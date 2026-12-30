import type {
  NewebContextManager,
  Logger,
  Observable,
  ResourceDataDefInline,
  NewebResourceDefFactory,
  NewebObject,
  ResourceConfiguration,
  ResourceData,
  NewebMetaInputMetaType
} from "./../index.d.ts";

export interface TypedResourceHandle<T> {
  readonly key: string;
  readonly revision: number;
  read(): T;
  update(value: T): void;
  subscribe(listener: (value:T, revision:number)=>void): ()=>void;
  dispose(): void;
}

function isRecord(value:unknown):value is Record<string,unknown> {
  return typeof value==="object"&&value!==null&&!Array.isArray(value)&&(Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null);
}
function isJsonData(value:unknown,seen=new Set<object>()):value is ResourceData {
  if(value===null||typeof value==="string"||typeof value==="boolean")return true;
  if(typeof value==="number")return Number.isFinite(value);
  if(typeof value!=="object"||seen.has(value))return false;
  seen.add(value);
  const valid=Array.isArray(value)?value.every(item=>isJsonData(item,seen)):isRecord(value)&&Object.values(value).every(item=>isJsonData(item,seen));
  seen.delete(value);return valid;
}
function checkSchema(schema:NewebMetaInputMetaType,value:unknown,path:string):void {
  const invalid=(reason:string):never=>{throw new TypeError(`${path}: ${reason}`);};
  if(value===null||value===undefined){if("required" in schema&&schema.required)invalid("required");return;}
  switch(schema.type){
    case "boolean":if(typeof value!=="boolean")invalid("expected boolean");break;
    case "number":if(typeof value!=="number"||!Number.isFinite(value))invalid("expected finite number");else {if(schema.min!==undefined&&value<schema.min)invalid("below minimum");if(schema.max!==undefined&&value>schema.max)invalid("above maximum");if(schema.enum&&!schema.enum.includes(value))invalid("not in enum");}break;
    case "string":if(typeof value!=="string")invalid("expected string");else {if(schema.regex&&!new RegExp(schema.regex).test(value))invalid("pattern mismatch");if(schema.enum&&!schema.enum.includes(value))invalid("not in enum");}break;
    case "object":if(!isRecord(value))invalid("expected object");else for(const [key,child] of Object.entries(schema.properties))checkSchema(child,value[key],`${path}.${key}`);break;
    case "array":if(!Array.isArray(value))invalid("expected array");else {if(schema.min!==undefined&&value.length<schema.min)invalid("too few items");if(schema.max!==undefined&&value.length>schema.max)invalid("too many items");const itemType=schema.itemType;if(itemType)for(const [i,item] of value.entries()){const itemPath=`${path}[${i}]`;if(typeof itemType==="string"){if(typeof item!==itemType||itemType==="bigint")invalid(`unsupported or invalid item at ${itemPath}`);}else if(itemType.type==="object")checkSchema({name:itemPath,type:"object",required:true,properties:itemType.properties},item,itemPath);else {if(!Array.isArray(item))invalid(`expected nested array at ${itemPath}`);else for(const [j,nested] of item.entries())checkSchema(itemType.items,nested,`${itemPath}[${j}]`);}}}break;
    default:invalid(`unsupported resource schema type ${schema.type}`);
  }
}

export class NewebResource implements NewebObject {
  public static objectName: string = "NewebResource";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebResource.objectName;
  }

  public mainResource: ResourceDataDefInline | undefined;
  public readonly resources: Map<string | number, ResourceDataDefInline> = new Map();
  private _config?: ResourceConfiguration;
  get config():ResourceConfiguration|undefined {return this._config;}
  public readonly key: string;
  private _revision=0;
  get revision():number{return this._revision;}
  private disposed=false;
  private publishing=false;
  private accepted:ResourceData=null;
  public readonly id: number = 0;

  public observable: Observable<unknown>;
  private logger: Logger;
  private contextManager: NewebContextManager;
  private resourceDefFactory: NewebResourceDefFactory;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    resourceDefFactory: NewebResourceDefFactory,
    observable: Observable<unknown>,
    config?: ResourceConfiguration,
    key: string = observable.name,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.resourceDefFactory = resourceDefFactory;
    this._config = config;
    this.key = key;
    this.observable = observable;
    this.logger = this.contextManager.getLogger(this);
  }

  private ensureLive() { if(this.disposed)throw new Error(`resource disposed: ${this.key}`); }

  private validate(data:unknown):asserts data is ResourceData {
    if(this._config)checkSchema(this._config.tools.editor,data,this.key);
    if(!isJsonData(data))throw new TypeError(`${this.key}: resource must be finite JSON data`);
  }

  attachDefinition(config:ResourceConfiguration):void {
    this.ensureLive();
    if(this._config){if(JSON.stringify(this._config.tools.editor)!==JSON.stringify(config.tools.editor))throw new Error(`conflicting resource schema: ${this.key}`);return;}
    if(this.mainResource)checkSchema(config.tools.editor,this.accepted,this.key);
    for(const def of this.resources.values())checkSchema(config.tools.editor,def.data,this.key);
    this._config=config;
  }

  add(def: ResourceDataDefInline) {
    this.ensureLive();this.validate(def.data);
    const snapshot={...def,data:structuredClone(def.data)};
    if (def.id !== undefined) this.resources.set(def.id,snapshot);
    else {this.mainResource=snapshot;this.update(snapshot.data);}
    return snapshot;
  }

  update(data:unknown) {
    this.ensureLive();if(this.publishing)throw new Error(`resource update during notification: ${this.key}`);this.validate(data);
    this.accepted=structuredClone(data);
    if(this.mainResource)this.mainResource={...this.mainResource,data:structuredClone(this.accepted)};
    this.observable.data=structuredClone(this.accepted);
    this._revision++;
    this.publishing=true;
    try{this.observable.emit(this.observable.data);}finally{this.publishing=false;}
  }

  typed<T>(accepts:(value:unknown)=>value is T):TypedResourceHandle<T> {
    this.ensureLive();const resource=this;let disposed=false;const stops=new Set<()=>void>();
    const live=()=>{resource.ensureLive();if(disposed)throw new Error(`resource handle disposed: ${resource.key}`);};
    const read=():T=>{live();const value=structuredClone(resource.accepted);if(!accepts(value))throw new TypeError(`resource handle type mismatch: ${resource.key}`);return value;};
    read();
    return {get key(){return resource.key;},get revision(){live();return resource.revision;},read,
      update(value:T){live();if(!accepts(value))throw new TypeError(`resource handle type mismatch: ${resource.key}`);resource.update(value);},
      subscribe(listener){live();const onValue=()=>listener(read(),resource.revision);resource.observable.addListener(onValue);const stop=()=>{resource.observable.removeListener(onValue);stops.delete(stop);};stops.add(stop);return stop;},
      dispose(){if(disposed)return;disposed=true;for(const stop of stops)stop();}}
  }

  destroy() {if(this.disposed)return;this.disposed=true;this.observable.destroy();}
}
