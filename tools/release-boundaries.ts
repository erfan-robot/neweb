// A narrow policy over Deno's resolved graph, not a second architecture generator.
type Layer="definition"|"api"|"runtime"|"adapter"|"editor"|"exporter"|"external";
type Edge={from:string;to:string;kind:"code"|"type";fromLayer:Layer;toLayer:Layer};
function record(value:unknown):value is Record<string,unknown>{return typeof value==="object"&&value!==null&&!Array.isArray(value);}
function path(value:string):string{if(value.startsWith("packages/"))return value;const i=value.indexOf('/packages/');return i>=0?value.slice(i+1):value;}
function layer(value:string):Layer{const p=path(value);if(p.startsWith('packages/engine/packages/def/'))return 'definition';if(p.startsWith('packages/engine/packages/api/'))return 'api';if(p.startsWith('packages/engine/packages/core/'))return 'runtime';if(p.startsWith('packages/libraries/')||p.startsWith('packages/adapters/'))return 'adapter';if(p.startsWith('packages/editor/'))return 'editor';if(p.startsWith('packages/exporter/'))return 'exporter';return 'external';}
const allowed:Record<Layer,ReadonlySet<Layer>>={definition:new Set(['definition']),api:new Set(['api','definition']),runtime:new Set(['runtime','api','definition']),adapter:new Set(['adapter','runtime','api','definition','external']),editor:new Set(['editor','adapter','runtime','api','definition','external']),exporter:new Set(['exporter','adapter','runtime','api','definition','external']),external:new Set(['external'])};
function legacy(edge:Edge):boolean{return edge.kind==='type'&&edge.from==='packages/engine/packages/api/api.d.ts'&&edge.to==='packages/engine/packages/core/index.d.ts';}
export function inspectReleaseGraph(graph:unknown){
 if(!record(graph)||!Array.isArray(graph.modules)||graph.modules.length===0)throw Error('missing Deno module graph');
 const edges:Edge[]=[];const unresolved:string[]=[];const modules=new Set<string>();
 for(const mod of graph.modules){if(!record(mod)||typeof mod.specifier!=='string')throw Error('invalid Deno module receipt');const from=path(mod.specifier);modules.add(from);if(mod.error)unresolved.push(from+': '+String(mod.error));if(mod.dependencies===undefined)continue;if(!Array.isArray(mod.dependencies))throw Error('invalid Deno dependency receipt');
  for(const dep of mod.dependencies){if(!record(dep))throw Error('invalid dependency');for(const kind of ['code','type'] as const){const target=dep[kind];if(target===undefined)continue;if(!record(target)||typeof target.specifier!=='string'){unresolved.push(from+': '+String(dep.specifier));continue;}const to=path(target.specifier);edges.push({from,to,kind,fromLayer:layer(from),toLayer:layer(to)});if(target.error)unresolved.push(from+': '+String(target.error));}}
 }
 const forbidden=edges.filter(edge=>!allowed[edge.fromLayer].has(edge.toLayer)&&!legacy(edge));
 const cross=edges.filter(e=>e.fromLayer!==e.toLayer);
 const reach=(from:Layer,to:Layer,seen=new Set<Layer>()):boolean=>{if(from===to)return true;if(seen.has(from))return false;seen.add(from);return cross.some(e=>e.fromLayer===from&&reach(e.toLayer,to,seen));};
 const crossLayerCycleEdges=cross.filter(e=>reach(e.toLayer,e.fromLayer));
 return {ok:forbidden.length===0&&unresolved.length===0,moduleCount:modules.size,edgeCount:edges.length,forbidden,unresolved,legacyTypeEdges:edges.filter(legacy),crossLayerCycleEdges};
}
if(import.meta.main){const source=await new Response(Deno.stdin.readable).text();const report=inspectReleaseGraph(JSON.parse(source));console.log(JSON.stringify(report,null,2));if(!report.ok)Deno.exit(1);}
