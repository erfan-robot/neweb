const Re = /* @__PURE__ */ new Set([
  "component.ts",
  "component.js",
  "component.ts.js"
]);
function Te(g) {
  for (const t of Re)
    if (g.endsWith(t))
      return !0;
  return !1;
}
const $e = /* @__PURE__ */ new Set([
  ".tsx",
  ".jsx",
  ".tsx.js",
  ".jsx.js"
]);
function Le(g) {
  for (const t of $e)
    if (g.endsWith(t))
      return !0;
  return !1;
}
const Ee = /* @__PURE__ */ new Map();
function De(g) {
  for (const [t] of Ee)
    if (g.endsWith(t))
      return !0;
  return !1;
}
const Ae = /* @__PURE__ */ new Set([
  ".ts",
  ".js",
  ".ts.js"
]);
function Pe(g) {
  for (const t of Ae)
    if (g.endsWith(t))
      return !0;
  return !1;
}
const We = /* @__PURE__ */ new Set([
  "library.ts",
  "library.ts.js",
  "library.js"
]);
function ze(g) {
  for (const t of We)
    if (g.endsWith(t))
      return !0;
  return !1;
}
const He = /* @__PURE__ */ new Set([
  "tool.ts",
  "tool.ts.js"
]);
function Be(g) {
  for (const t of He)
    if (g.endsWith(t))
      return !0;
  return !1;
}
const Oe = /* @__PURE__ */ new Set([
  "resource.ts",
  "resource.ts.js",
  "resource.js"
]);
function Ge(g) {
  for (const t of Oe)
    if (g.endsWith(t))
      return !0;
  return !1;
}
function Ne(g) {
  return g.endsWith("scene.json") ? "scene" : ze(g) ? "library" : Te(g) ? "component" : g.endsWith("res.json") ? "resourceData" : Le(g) ? "uiComponent" : Be(g) ? "tool" : Ge(g) ? "resourceDefinition" : De(g) ? "uiComponent" : Pe(g) ? "module" : "maintained";
}
function ve(g) {
  return g.substring(g.lastIndexOf("/") + 1);
}
function Je(g) {
  const t = globalThis;
  return typeof t.Deno < "u" ? "deno" : typeof t.Bun < "u" ? "bun" : typeof t.process < "u" ? "node" : typeof t.window < "u" && typeof t.window?.document < "u" ? "web" : typeof t.window > "u" && typeof t.self < "u" ? "worker" : typeof t[g] < "u" ? "maintained" : "unknown";
}
const Ke = /\s+/g;
function $(g) {
  return g.replace(Ke, "_").toLowerCase();
}
function Ve(g, t, e) {
  return t ? `${$(t.name)}${t.package ? `.${$(t.package)}` : ""}.${$(g)}` : $(g);
}
function Xe(g) {
  return g.includes("::select(");
}
const Ye = /^(.+?)::default$/, xe = /^(.+?)::select\((.+?)\)$/;
function Ze(g) {
  const t = g.match(Ye);
  if (t) return t[1];
  const e = g.match(xe);
  return e ? e[1] : g;
}
function Qe(g) {
  const t = g.match(xe);
  return t ? t[2] : g;
}
function Se(g) {
  return typeof g == "function";
}
function qe(g) {
  return typeof g == "function" && /^class\s/.test(Function.prototype.toString.call(g));
}
function _e(g) {
  return !!g && typeof g.then == "function" && typeof g.catch == "function";
}
function Ue(g) {
  return typeof g == "function" && g.constructor.name === "AsyncFunction";
}
function D(g) {
  return Ue(g) || _e(g);
}
const J = class J {
  constructor(t, e) {
    this.id = 0, this.componentApiMap = /* @__PURE__ */ new Map(), this.id = t, this.logger = e.getLogger(this), this.contextManager = e;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return J.objectName;
  }
  async loadComponentFromUrl(t) {
    try {
      if (this.contextManager.fileExtensions) {
        const n = this.contextManager.getFileExtension(t.href, this.contextManager.fileExtensions);
        n !== t.href && (t = new URL(n, this.url));
      }
      let e = this.componentApiMap.get(
        t.href
      );
      return e || (e = (await import(
        /* @vite-ignore */
        t.href
      )).default, this.componentApiMap.set(t.href, e)), e;
    } catch (e) {
      this.logger.warn(
        "error while loading component",
        e
      );
    }
  }
};
J.objectName = "ComponentLoader";
let Dt = J;
const K = class K {
  constructor(t, e) {
    this.id = 0, this.id = t, this.contextManager = e, this.runtime = e.runtime, this.logger = this.contextManager.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return K.objectName;
  }
  async loadSceneFromUrl(t) {
    try {
      if (!t || !t.href.endsWith(".json")) {
        this.logger.warn("only Scene loading as json");
        return;
      }
      let e;
      switch (this.runtime) {
        case "node": {
          e = await import(
            /* @vite-ignore */
            t.href
          );
          break;
        }
        default: {
          const n = await fetch(t.href);
          if (!n.ok) {
            this.logger.warn("Failed to fetch scene", n);
            return;
          }
          e = await n.json();
        }
      }
      return e;
    } catch (e) {
      this.logger.error("fetching SceneDef failed", e);
    }
  }
};
K.objectName = "SceneLoader";
let At = K;
const V = class V {
  constructor(t, e, n) {
    this.id = 0, this.resourceApiMap = /* @__PURE__ */ new Map(), this.componentConnections = /* @__PURE__ */ new Set(), this.id = t, this.logger = e.getLogger(this), this.contextManager = e, this.resourceFactory = n;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return V.objectName;
  }
  loadResourceFromComponentApi(t) {
    this.componentConnections.has(t) || (this.componentConnections.add(t), this.resourceFactory.registerResource(t.resources));
  }
  async loadResourceFromUrl(t) {
    try {
      if (this.contextManager.fileExtensions) {
        const n = this.contextManager.getFileExtension(t.href, this.contextManager.fileExtensions);
        if (n.endsWith("x")) {
          this.logger.warn("resource of type jsx or tsx not allowed", t);
          return;
        }
        n !== t.href && (t = new URL(t.href + n));
      }
      let e = this.resourceApiMap.get(
        t.href
      );
      return e || (e = (await import(
        /* @vite-ignore */
        t.href
      )).default, this.resourceApiMap.set(t.href, e), this.resourceFactory.registerResource(e.resources)), e;
    } catch (e) {
      this.logger.warn(
        "error while loading component",
        e
      );
    }
  }
};
V.objectName = "ResourceLoader";
let Pt = V;
const X = class X {
  constructor(t, e, n) {
    this.id = 0, this.libraryApiMap = /* @__PURE__ */ new Map(), this.componentConnections = /* @__PURE__ */ new Set(), this.id = t, this.logger = e.getLogger(this), this.contextManager = e, this.libraryFactory = n;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return X.objectName;
  }
  loadLibraryFromComponentApi(t) {
    if (this.componentConnections.has(t)) return;
    this.componentConnections.add(t);
    const e = t.componentApi.libraries;
    e && e.size > 0 && this.libraryFactory.addLibraries(e);
  }
  async loadResourceFromUrl(t) {
    try {
      if (this.contextManager.fileExtensions) {
        const n = this.contextManager.getFileExtension(t.href, this.contextManager.fileExtensions);
        if (n.endsWith("x")) {
          this.logger.warn("resource of type jsx or tsx not allowed", t);
          return;
        }
        n !== t.href && (t = new URL(t.href + n));
      }
      let e = this.libraryApiMap.get(
        t.href
      );
      return e || (e = (await import(
        /* @vite-ignore */
        t.href
      )).default, this.libraryApiMap.set(t.href, e), this.libraryFactory.addLibraries(e.libraries)), e;
    } catch (e) {
      this.logger.warn(
        "error while loading component",
        e
      );
    }
  }
};
X.objectName = "LibraryLoader";
let Wt = X;
const w = class w {
  constructor(t) {
    this.id = 0, this.object = t, this.id = t.id, this.newebObjectName = t.objectName;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return w.objectName;
  }
  static set options(t) {
    t.prefix && (w.prefix = t.prefix), t.level && w.setLevel(t.level), w.withStack = !!t.withStack, w.allowLevelSwitch = !!t.allowLevelSwitch;
  }
  static set runtime(t) {
    w._runtime = t, w.prefix = `${w.runtime === "worker" ? "[worker]" : "[main]"}`;
  }
  static setLevel(t) {
    if (w.allowLevelSwitch)
      switch (t) {
        case "debug":
          w.level = 4;
          break;
        case "log":
          w.level = 3;
          break;
        case "warn":
          w.level = 2;
          break;
        case "error":
          w.level = 1;
          break;
        case "silent":
          w.level = 0;
          break;
      }
  }
  getCaller() {
    return `[${new Error().stack?.split(`
`)?.[3]?.trim()}]` || "unknown";
  }
  debug(...t) {
    w.level < 4 || (w.withStack && w.allowStack ? (this.getCaller(), console.log(`${w.prefix}[${this.newebObjectName}]`, ...t)) : console.log(`${w.prefix}[${this.newebObjectName}]`, ...t));
  }
  log(...t) {
    if (!(w.level < 3))
      if (w.withStack && w.allowStack) {
        const e = this.getCaller();
        console.log(w.prefix, e, ...t);
      } else
        console.log(w.prefix, ...t);
  }
  warn(...t) {
    if (!(w.level < 2))
      if (w.withStack && w.allowStack) {
        const e = this.getCaller();
        console.warn(w.prefix, e, ...t);
      } else
        console.warn(w.prefix, ...t);
  }
  error(...t) {
    if (!(w.level < 1))
      if (w.withStack && w.allowStack) {
        const e = this.getCaller();
        console.error(w.prefix, e, ...t);
      } else
        console.error(w.prefix, ...t);
  }
};
w.objectName = "Logger", w._options = {
  prefix: "[neweb]",
  level: "silent",
  withStack: !1,
  allowLevelSwitch: !0
}, w.withStack = !1, w.level = 0, w.prefix = "", w.allowStack = !0, w.allowLevelSwitch = !0;
let I = w;
const x = class x {
  constructor() {
    return this.remoteMethods = {}, this.remoteComponents = {}, this.workersMap = /* @__PURE__ */ new Map(), this.threadName = "ThreadManager.thread", this.id = 0, this.self = globalThis.self, this.newebFactoryUrl = "", this.newebUrl = "", this.name = "ThreadManager", this.logger = void 0, x._construtor || (x._construtor = this, this.id = Date.now(), this.init()), x._construtor;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return x.objectName;
  }
  stop() {
    if (!this.bindedOnMessage)
      throw this.logger.warn(
        "something did go wrong, EventDispatcher not conntect",
        this
      ), new Error("something did go wrong, EventDispatcher not conntect");
    this.self?.removeEventListener("message", this.bindedOnMessage);
  }
  init() {
    if (this.logger = new I(this), this.bindedOnMessage)
      throw this.logger.warn(
        "something did go wrong, EventDispatcher created twice",
        this
      ), new Error("something did go wrong, EventDispatcher created twice");
    this.bindedOnMessage = this.onEvent.bind(this), this.self?.addEventListener("message", this.bindedOnMessage);
  }
  router(t) {
    const e = t.to;
    if (e === this.threadName || e === this.threadId)
      return t.command.action === "result" ? this.onResult(t) : this.onMessage(t);
    if (e === "main" || e === this.mainId)
      return this.self.postMessage(t);
    let n = this.workersMap.get(e);
    if (n)
      return n.postMessage(t);
    if (t.clientId) {
      let s = this.workersMap.get(t.clientId);
      if (s)
        return s.postMessage(t);
    }
    this.logger.warn("unknown message target send to host", e), this.self.postMessage(t);
  }
  onEvent(t) {
    this.logger.debug("onEvent", t.data), t.isTrusted && this.router(t.data);
  }
  onResult(t) {
    return t.command.resultAction === "createNeweb" ? this.onFactoryResult(t) : this.onWorkerResult(t);
  }
  onFactoryResult(t) {
    switch (t.command.resultAction) {
      case "createNeweb": {
        this.logger.debug("createNewebResult", t);
        break;
      }
    }
  }
  onWorkerResult(t) {
    this.logger.debug("onWorkerResult", t);
  }
  onMessage(t) {
    try {
      switch (t.command.action) {
        case "createThreadManager": {
          this.createThreadManager(t);
          break;
        }
        case "updateRemote": {
          this.updateRemote(t);
          break;
        }
        case "createThread": {
          this.createThread(t);
          break;
        }
      }
    } catch (e) {
      throw this.logger.warn("something went wrong with the dispatched messages", e), new Error(
        `[worker][${this.name}] something went wrong with the dispatched messages`
      );
    }
  }
  createThreadManager(t) {
    if (this.mainId) {
      this.logger.warn("event dispatcher already initilized");
      return;
    }
    const e = t.command;
    if (this.mainId = e.newebId, this.newebFactoryUrl = e.newebFactoryUrl, this.newebUrl = e.newebUrl, this.config = e.config, this.threadId = e.threadManagerId, e.remote && (this.remoteMethods = e.remote), e.config && (this.config = e.config), I.runtime = "worker", this.logger = new I(this), t.sync) {
      const n = this.createMessageResult("createThreadManager", t, this.mainId, { engineId: this.threadId });
      this.router(n);
    }
  }
  createMessageResult(t, e, n, s, i) {
    return {
      from: this.threadId,
      to: n,
      sync: e.sync,
      command: {
        action: "result",
        resultAction: t,
        data: s,
        errors: i
      }
    };
  }
  updateRemote(t) {
    const e = t.command.remote?.methods;
    if (e)
      for (const [s, i] of Object.entries(e))
        this.remoteMethods[s] || (this.remoteMethods[s] = i);
    const n = t.command.remote?.components;
    if (n)
      for (const [s, i] of Object.entries(n))
        this.remoteComponents[s] || (this.remoteComponents[s] = i);
    if (t.sync) {
      const s = this.createMessageResult(
        "updateRemote",
        t,
        t.from,
        {
          remote: {
            methods: this.remoteMethods,
            components: this.remoteComponents
          }
        }
      );
      this.router(s);
    }
  }
  createThread(t) {
    const e = t.command;
    try {
      if (!this.bindedOnMessage)
        throw this.logger.warn("something went wrong setting up EventEmitter", this), new Error(
          `[worker][${this.name}] something went wrong setting up EventEmitter`
        );
      const n = t.to;
      if (!n)
        throw this.logger.warn("no target specified for createThread", t), new Error(
          `[worker][${this.name}] no target specified for createThread`
        );
      let s = this.workersMap.get(n);
      if (s) {
        let o = this.createMessageResult("createThread", t, t.from, {
          threadId: n
        });
        return this.router(o);
      }
      const r = {
        from: t.from,
        to: n,
        sync: t.sync,
        command: {
          action: "createNeweb",
          newebUrl: this.newebUrl,
          newebId: this.mainId,
          threadId: e.threadId,
          threadManagerId: this.threadId,
          threadName: t.command.thread,
          remote: {
            methods: this.remoteMethods,
            components: this.remoteComponents
          },
          config: this.config
        }
      };
      s = new Worker(this.newebFactoryUrl, {
        name: t.command.thread,
        type: "module",
        credentials: this.config?.thread?.options?.credentials
      }), s.addEventListener(
        "message",
        this.bindedOnMessage
      ), this.workersMap.set(e.threadId, s), this.workersMap.set(t.command.thread, s), s.postMessage(r);
    } catch (n) {
      throw this.logger.warn(
        "something went wrong wile sending command to worker",
        n
      ), new Error(
        `[worker][${this.name}] something went wrong wile sending command to worker`
      );
    }
  }
};
x.objectName = "ThreadManager";
let zt = x;
const je = new zt(), S = class S {
  constructor() {
    return this.id = 0, this.isStopped = !1, this.logger = void 0, this.listener = (t) => {
      this.onMessage(t);
    }, S._construtor || (this.id = Date.now(), S._construtor = this, this.logger = new I(this), this.init(), je.stop()), S._construtor;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return S.objectName;
  }
  stop() {
    this.isStopped = !0, globalThis.self?.removeEventListener(
      "message",
      this.listener
    );
  }
  init() {
    globalThis.self?.addEventListener(
      "message",
      this.listener
    );
  }
  async onMessage(t) {
    switch (this.logger.debug("[onMessage]", t), t.data.command?.action) {
      case "createThreadManager": {
        this.stop();
        break;
      }
      case "createNeweb": {
        try {
          if (this.isStopped) return;
          this.isStopped = !0, globalThis.self?.removeEventListener(
            "message",
            this.listener
          ), this.bootstrapNeweb(t.data);
        } catch (s) {
          this.logger.error("could not load neweb from Url", s);
        }
        break;
      }
    }
  }
  dispatchMessage(t) {
    globalThis.self?.postMessage(t);
  }
  async bootstrapNeweb(t) {
    try {
      const e = t.command, s = await import(
        /* @vite-ignore */
        new URL(e.newebUrl).href
      );
      this.logger.debug("Loaded Neweb module", s);
      const i = s.Neweb, r = new i({
        threadName: e.threadName,
        worker: {
          threadId: e.threadId,
          remote: e.remote,
          threadManagerId: e.threadManagerId,
          clientId: e.newebId
        }
      });
      if (t.sync) {
        const o = {
          from: e.threadId,
          to: t.from,
          sync: t.sync,
          command: {
            action: "result",
            resultAction: "createNeweb",
            data: e.threadId
          }
        };
        this.dispatchMessage(o);
      }
      this.logger.debug("starting neweb from worker", r);
    } catch (e) {
      this.logger.error("could not bootstrap neweb", e);
    }
  }
};
S.objectName = "NewebFactory";
let Ht = S;
const tn = new Ht(), j = class j {
  constructor(t, e) {
    this.log = [], this.createId = (s) => (this.log.push({ create: this.lastId, from: s }), this.lastId++), this.getLogger = (s) => new I(s), this.newebNameParser = $, this.nameFromNamespace = Ve, this.isChildSelector = Xe, this.newebParentComponentNameFromSelector = Ze, this.newebChildComponentNameFromSelector = Qe, this.lastId = 0, this.newebFactory = tn, this.newebFactory.stop(), this.lastId = 0, this.id = 0, this.engineUrl = t.url, this.neweb = t, this.engineId = t.engineId, this.runtime = t.runtime, this.isWorker = t.isWorker, this.isWorker && (I.runtime = t.runtime), this.threadName = t.threadName, this.logger = this.getLogger(this), this.observableFactory = new Xt(this.createId(this), this), this.rpcFactory = new we(this.createId(this), this), this.sceneLoader = new At(this.createId(this), this), this.libraryFactory = new Ot(this.createId(this), this), this.libraryLoader = new Wt(this.createId(this), this, this.libraryFactory), this.configFactory = new Fe(this.createId(this), this, e), this.uiComponentFactory = new Kt(this.createId(this), this), this.config = this.configFactory.build(), this.workerFactory = new fe(
      this.createId(this),
      this
    ), this.websocketFactory = new be(this.createId(this), this, this.rpcFactory), this.httpFactory = new Me(this.createId(this), this, this.rpcFactory), this.communication = new ie(
      this.createId(this),
      this,
      this.workerFactory,
      this.rpcFactory,
      this.config
    ), this.serverClientCommunicationFactory = new Vt(
      this.createId(this),
      this,
      this.rpcFactory,
      this.websocketFactory,
      this.httpFactory
    ), this.serverClientCommunication = this.serverClientCommunicationFactory.build(this.communication), this.communication.serverClientCommunication = this.serverClientCommunication, this.config.communication = this.communication, this.communication.updateConfig(this.config), this.rpcFactory.communication = this.serverClientCommunication, this.workerFactory.communication = this.communication, this.workerFactory.workerConnection.communication = this.communication, this.sceneDefFactory = new _t(this.createId(this), this), this.eventConnectionFactory = new ye(
      this.createId(this),
      this,
      this.observableFactory
    ), this.componentLoader = new Dt(this.createId(this), this), this.entityFactory = new Yt(
      this.createId(this),
      this
    ), this.resourceDefFactory = new Qt(
      this.createId(this),
      this
    ), this.resourceFactory = new qt(
      this.createId(this),
      this,
      this.observableFactory,
      this.resourceDefFactory
    ), this.componentFactory = new Gt(
      this.createId(this),
      this,
      this.observableFactory,
      this.libraryFactory,
      this.rpcFactory,
      this.resourceFactory,
      this.uiComponentFactory
    ), this.httpFactory.componentFactory = this.componentFactory, this.websocketFactory.componentFactory = this.componentFactory, this.uiComponentFactory.componentFactory = this.componentFactory, this.connectionFactory = new Jt(
      this.createId(this),
      this,
      this.componentLoader,
      this.resourceFactory
    ), this.resourceLoader = new Pt(this.createId(this), this, this.resourceFactory), this.pathFactory = new Zt(
      this.createId(this),
      this,
      this.resourceDefFactory,
      this.sceneLoader,
      this.resourceLoader,
      this.libraryLoader
    ), this.communication.pathFactory = this.pathFactory, this.sceneFactory = new te(
      this.createId(this),
      this,
      this.runtime,
      this.componentFactory,
      this.connectionFactory,
      this.pathFactory,
      this.sceneDefFactory,
      this.entityFactory,
      this.rpcFactory,
      this.observableFactory,
      this.eventConnectionFactory,
      this.libraryLoader,
      this.resourceLoader,
      this.resourceFactory,
      this.configFactory
    ), this.communication.sceneFactory = this.sceneFactory, this.appFactory = new Bt(
      this.createId(this),
      this,
      this.sceneFactory,
      this.entityFactory
    ), this.app = this.appFactory.build(), this.sceneFactory.app = this.app, this.eventConnectionFactory.app = this.app, this.componentFactory.app = this.app, this.communication.app = this.app;
    const n = e?.worker?.remote;
    n && (this.rpcFactory.remoteMethods = n.methods, this.componentFactory.remoteComponents = n.components), this.toolFactory = new Ce(
      this.createId(this),
      this,
      this.observableFactory,
      this.pathFactory,
      this.workerFactory,
      this.sceneFactory,
      this.resourceFactory,
      this.rpcFactory,
      this.libraryFactory,
      this.componentFactory,
      this.uiComponentFactory
    ), this.componentFactory.toolFactory = this.toolFactory;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return j.objectName;
  }
  get methods() {
    return this.rpcFactory.localMethodMap;
  }
  get hostUrl() {
    return this.config?.hostUrl;
  }
  get hostWsUrl() {
    return this.config?.hostWsUrl;
  }
  get isHost() {
    return this.config?.isHost;
  }
  get mode() {
    return this._mode;
  }
  set loggerOptions(t) {
    I.options = t;
  }
  set mode(t) {
    this._mode ? this.logger.warn(`Mode reset not allowed ${this._mode} not switch to ${t}!`) : (this._mode = t, this.logger.debug(`Mode changed from ${this._mode} to ${t}`));
  }
  async buildRoot(t) {
    if (this.app.pathUrlMap.has(t.href))
      throw this.logger.warn("url is already loaded", t.href), new Error("[ContextManager] url is already loaded");
    this.logger.debug("loading scene", t.href);
    try {
      if (!await this.sceneFactory.buildRoot(t))
        throw this.logger.warn("loading scene faild", t.href), new Error("[ContextManager] loading scene faild check logs");
    } catch (e) {
      throw this.logger.error("error while loading scene", e), new Error("[ContextManager] error while loading scene");
    }
    return !0;
  }
  async destroy() {
    this.workerFactory.destroy();
    const t = [];
    try {
      for (const e of this.app.sceneMap.values())
        this.logger.debug("destroying scene started", e.name), await this.sceneFactory.destroyScene(e), this.logger.debug("destroying scene finished", e.name);
    } catch (e) {
      this.logger.error("error while destroy", e), t.push(e);
    }
    return t.length ? t : void 0;
  }
  getFileExtension(t, e) {
    const { extension: n, modify: s } = e;
    return s && (s.replace ? t = n.replace(s.replace[0], s.replace[1]) : t = `${s.pre ?? ""}${n}${s.post ?? ""}`), n && (/\.(ts|tsx|js|jsx)$/.test(t) ? t = t.replace(/\.(ts|tsx|js|jsx)$/, n.startsWith(".") ? n : `.${n}`) : t = t + (n.startsWith(".") ? n : `.${n}`)), t;
  }
};
j.objectName = "NewebContextManager", j.runtimeKey = "neweb.core.runtime", j.detectRuntime = () => Je(j.runtimeKey);
let A = j;
const Y = class Y {
  constructor(t, e, n, s) {
    this.id = 0, this.id = t, this.contextManager = e, this.sceneFactory = n, this.entityFactory = s;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Y.objectName;
  }
  build() {
    const t = this.sceneFactory.build("app-thread"), e = this.entityFactory.build();
    t.entityUidMap.set("thread", e);
    const n = this.entityFactory.build();
    return new ae(this.contextManager.createId(this), this.contextManager, t, n);
  }
};
Y.objectName = "NewebAppFactory";
let Bt = Y;
const Z = class Z {
  constructor(t, e) {
    this.createLibraryName = (n) => {
      const s = n.namespace;
      let i = `${s.name}.${n.name}`;
      return s.package && (i = `${s.name}.${s.package}.${n.name}`), s.version && (i = `${i}@${s.version}`), i;
    }, this.getLibraryName = (n) => {
      if (typeof n == "string")
        return n;
      const s = n.namespace;
      let i = `${s.name}.${n.name}`;
      return s.package && (i = `${s.name}.${s.package}.${n.name}`), s.version && (i = `${i}@${s.version}`), i;
    }, this.libraries = /* @__PURE__ */ new Map(), this.id = 0, this.id = t, this.contextManager = e, this.logger = e.getLogger(this), this.libraryObject = new se(e.createId(this), this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Z.objectName;
  }
  addLibraries(t) {
    for (const [e, n] of t) {
      const s = this.createLibraryName(e);
      if (this.libraries.has(s)) {
        this.logger.warn(`Library ${s} is already registered.`);
        continue;
      }
      this.libraries.set(s, n);
      let i = this.getLibraryName({
        name: e.name,
        namespace: {
          name: e.namespace.name
        }
      });
      this.libraries.set(i, n), i = this.getLibraryName({
        name: e.name,
        namespace: {
          name: e.namespace.name,
          version: e.namespace.version
        }
      }), this.libraries.set(i, n), i = this.getLibraryName({
        name: e.name,
        namespace: {
          name: e.namespace.name,
          package: e.namespace.package
        }
      }), this.libraries.set(i, n), i = this.getLibraryName({
        name: e.name,
        namespace: {
          name: e.namespace.name,
          version: e.namespace.version
        }
      }), this.libraries.set(i, n);
    }
  }
  getLibrary() {
    return this.libraryObject;
  }
};
Z.objectName = "NewebLibraryFactory";
let Ot = Z;
const U = class U {
  constructor(t, e, n, s, i, r, o) {
    this.newebComponentMetaFactory = (a, c) => {
      const p = new O(this.contextManager.createId(this), this.contextManager, a, c);
      return p.componentUidMap = this.componentUidMap, p.componentDictionary = this.componentDictionaryByGroup, p;
    }, this.newebComponentObjectFactory = (a) => {
      const c = new ke(this.contextManager.createId(this));
      return c.componentMeta = a, c.componentConstructor = a.componentConstructor, a.info && (c.name = a.info.name, c.namespace = a.info.namespace, c.config = a.info.config, c.runtime = a.info.runtime, c.componentType = a.info.componentType, c.info = a.info), c;
    }, this.newebComponentObjectFactoryFromUid = (a) => {
      const c = new ke(this.contextManager.createId(this));
      return c.uid = a, c;
    }, this.componentFromBuilder = (a) => {
      let c = a.name;
      return a.namespace && (c = `${a.namespace.name}.${a.name}`, a.namespace.package && (c = `${a.namespace.name}.${a.namespace.package}.${a.name}`)), a.child ? c = `${c}::select(${a.child})` : c = `${c}::default`, this.contextManager.newebNameParser(c);
    }, this.selectorFromBuilder = (a) => typeof a != "string" ? this.componentFromBuilder(a) : a, this.onBuild = async (a, c) => {
      if (a.connection)
        return await this.onBuild(a, c);
    }, this.checkBuild = (a, c) => !(c && c.local && !a.connection), this.getComponentName = (a) => {
      const c = a.match(U.parentSelectorMatcher);
      return c ? c[1] : a;
    }, this.getChildComponentName = (a) => {
      const c = a.match(U.childSelectorMatcher);
      return c ? c[1] : void 0;
    }, this.getParentComponent = (a) => {
      if (typeof a != "string") {
        let c = a.name;
        return a.namespace && (c = `${a.namespace.name}.${a.name}`, a.namespace.package && (c = `${a.namespace.name}.${a.namespace.package}.${a.name}`)), c;
      }
      return this.getComponentName(a);
    }, this.getChildComponent = (a) => typeof a != "string" ? a.child : this.getChildComponentName(a), this.getDictionary = (a) => {
      let c = this.componentDictionaryByType.get(a);
      return c || (c = /* @__PURE__ */ new Map(), this.componentDictionaryByType.set(a, c)), c;
    }, this.remoteComponents = {}, this.id = 0, this.waitingForUidComponentMap = /* @__PURE__ */ new Map(), this.uiComponentMap = /* @__PURE__ */ new Map(), this.componentDictionaryByType = /* @__PURE__ */ new Map(), this.waitingForUid = /* @__PURE__ */ new Map(), this.connections = /* @__PURE__ */ new Set(), this.componentUidMap = /* @__PURE__ */ new Map(), this.componentDictionaryByGroup = /* @__PURE__ */ new Map(), this.id = t, this.contextManager = e, this.observableFactory = n, this.libraryFactory = s, this.rpcFactory = i, this.resourceFactory = r, this.uiComponentFactory = o, this.name = e.threadName, this.logger = e.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return U.objectName;
  }
  get hostUrl() {
    return this.contextManager.hostUrl;
  }
  async registerConnection(t) {
    try {
      if (this.connections.has(t)) return;
      this.connections.add(t);
      const e = await t.load(), { component: n, config: s } = e.mainComponent;
      if (!n || s.runtime && s.runtime !== this.contextManager.runtime) return;
      const i = this.contextManager.nameFromNamespace(s.name, s.namespace, "component"), r = `${i}::default`, o = s.info?.type ?? "auto", a = this.getDictionary(o);
      let c = a.get(r);
      if (!c)
        c = this.newebComponentMetaFactory(r, i);
      else {
        c?.connection && this.logger.warn(`Component ${r} is already registered this might be not wanted check, new registration will be ignored`, t);
        return;
      }
      let p = t.createInfo(s.name);
      c.info = p, c.connection = t, c.componentConstructor = n, c.methods = t.methods, s.info && (c.metaInfo = s.info), s.groups && this.addToGroupDictionary(s.groups, c), a.set(r, c);
      const f = e.childComponents;
      if (!f) return;
      for (let [C, F] of f) {
        const b = t.createInfo(C);
        C = this.contextManager.nameFromNamespace(C, b.namespace, "component");
        let v = C;
        v = `${i}::select(${v})`;
        let d = a.get(v);
        if (!d)
          d = this.newebComponentMetaFactory(v, C);
        else if (d?.connection) {
          this.logger.warn(`Component ${r} is already registered this might be not wanted check, new registration will be ignored`, t);
          continue;
        }
        const u = b.config;
        d.info = b, d.componentConstructor = F, d.connection = t, d.mainComponent = c, u.info && (d.metaInfo = u.info), u.groups && this.addToGroupDictionary(u.groups, d), a.set(v, d);
      }
      e.reset();
    } catch (e) {
      this.logger.error("Failed to register connection", t, e);
    }
  }
  registerUiComponent(t, e) {
    const n = this.selectorFromBuilder(t);
    if (this.uiComponentMap.get(n)) {
      this.logger.warn(`UI Component ${n} is already registered`, e);
      return;
    }
    this.getDictionary("ui").set(n, e);
  }
  createMeta(t, e) {
    e || (e = "auto");
    const n = this.getDictionary(e), s = this.selectorFromBuilder(t);
    let i = n.get(s);
    if (i)
      return i;
    let r = t;
    return typeof t != "string" && (t.child ? r = this.contextManager.nameFromNamespace(t.child, t.namespace, "component") : r = this.contextManager.nameFromNamespace(t.name, t.namespace, "component")), i = new O(this.contextManager.createId(this), this.contextManager, s, r), n.set(s, i), i;
  }
  async createComponent(t, e, n, s) {
    let i = s.connection;
    if (!i)
      return;
    let r, o = n.uid;
    o && (r = this.componentUidMap.get(o)), r || (r = this.newebComponentObjectFactory(s), o && (r.uid = o, this.componentUidMap.set(o, r))), r.scene = t, r.entity = e, r.componentDef = n;
    const a = s.info;
    r.info = a;
    try {
      const c = this.createConnection(t, e, n, r, s), p = i.componentApi;
      let f;
      c.lazyHooks = {
        onInit: (F) => r.onInit = () => {
          try {
            F(), r.onInit = void 0;
          } catch (b) {
            this.logger.error("onInit failed", r.name, b);
          }
        },
        onReady: (F) => r.onReady = () => {
          try {
            F(), r.onReady = void 0;
          } catch (b) {
            this.logger.error("onReady failed", r.name, b);
          }
        },
        onDestroy: (F) => r.onDestroy = () => {
          try {
            F(), r.onDestroy = void 0;
          } catch (b) {
            this.logger.error("onDestroy failed", r.name, b);
          }
        }
      }, p.connect(c);
      const C = s.componentConstructor;
      switch (r.componentConstructor = C, a.componentType) {
        case "Class": {
          f = new C(), f.onInit && (D(f.onInit) && (r.lazy.onInit = !0), r.onInit = f.onInit.bind(f)), f.onReady && (D(f.onReady) && (r.lazy.onReady = !0), r.onReady = f.onReady.bind(f)), f.onDestroy && (D(f.onDestroy) && (r.lazy.onDestroy = !0), r.onDestroy = f.onDestroy.bind(f)), r.ref = f;
          break;
        }
        case "function": {
          r.ref = C();
          break;
        }
        case "AsyncFunction": {
          r.ref = await C();
          break;
        }
        default:
          throw this.logger.warn("unknown component type", a.name, a), new Error("unknown component type");
      }
      p.disconnect(), s.methods && s.methods.size && this.rpcFactory.registerComponentMeta(s), s.componentsById.set(r.id, r), o && this.updateWaitingForComponent(o);
    } catch (c) {
      this.logger.warn("building component failed", a.name, a, c);
    }
    return r;
  }
  addToGroupDictionary(t, e) {
    for (const n of t) {
      let s = this.componentDictionaryByGroup.get(n);
      s || (s = /* @__PURE__ */ new Map(), this.componentDictionaryByGroup.set(n, s)), s.set(e.selector, e);
    }
  }
  async updateWaitingForComponent(t) {
    const e = this.waitingForUid.get(t);
    if (e && e.size)
      for (const n of e) {
        const s = this.waitingForUidComponentMap.get(n);
        if (!s) {
          this.logger.warn("waiting for component missing", n);
          continue;
        }
        s.delete(t), s.size === 0 && (n?.onReady && (n.lazy.onReady ? await n.onReady() : n.onReady()), this.waitingForUidComponentMap.delete(n));
      }
    this.waitingForUid.delete(t);
  }
  createConnection(t, e, n, s, i) {
    const r = this.contextManager.app;
    let o = i.metaInfo;
    return o || (i.metaInfo = {
      type: "auto",
      componentType: s.info.componentType,
      injects: {},
      uses: {}
    }, o = i.metaInfo), {
      inject: (u) => {
        switch (o.type === "auto" && (o.injects[u] = !0), u) {
          case "app":
            return r;
          case "logger":
            return this.contextManager.getLogger(i);
          case "tool":
            return this.toolFactory.buildTool(i.info, t);
          case "meta":
            return i;
          case "config":
            return this.contextManager.config;
          case "scene":
            return t;
          case "entity":
            return e;
          case "componentDef":
            return n;
          case "libraries":
            return this.libraryFactory.getLibrary();
          default: {
            this.logger.warn("Unknown component injection", u);
            return;
          }
        }
      },
      getComponent: (u) => {
        switch (o.type === "auto" && (o.uses.getComponent = !0), u.by) {
          case "uid": {
            let l = this.componentUidMap.get(u.uid);
            if (l) return l;
            if (l = this.newebComponentObjectFactoryFromUid(u.uid), this.componentUidMap.set(u.uid, l), !l.componentConstructor) {
              const h = this.waitingForUid.get(u.uid);
              h ? h.add(l) : this.waitingForUid.set(u.uid, /* @__PURE__ */ new Set([s]));
              const y = this.waitingForUidComponentMap.get(l);
              y ? y.add(u.uid) : this.waitingForUidComponentMap.set(s, /* @__PURE__ */ new Set([u.uid]));
            }
            return s;
          }
          case "group":
            return this.componentDictionaryByGroup.get(u.group);
          case "name": {
            const l = this.selectorFromBuilder(u.name);
            return this.createMeta(l);
          }
          case "type":
            switch (u.type) {
              case "ui":
                return this.uiComponentMap;
              default:
                return this.componentDictionaryByType.get(u.type);
            }
          default: {
            this.logger.warn("Unknown component lookup", u);
            return;
          }
        }
      },
      createRpc: (u, l) => this.rpcFactory.build(u, l),
      getResource: (u) => (o.type === "auto" && (o.uses.getResource = !0), this.resourceFactory.getResource(t, e, u)),
      createInput: (u, l) => {
        o.type === "auto" && (o.uses.inputs = !0);
        let h;
        typeof u != "string" ? h = this.contextManager.nameFromNamespace(u.name, u.namespace, "input") : h = u;
        let y = l.data, k = l.scope ?? "scene", M;
        M = t.sceneDef.inputByName(h);
        const N = e.entityDef.inputByName(h);
        N && (M = N), M && (k = M.scope ?? k);
        let m;
        switch (k) {
          case "app": {
            if (m = r.inputs.get(h), m)
              return m;
            typeof M?.data < "u" && (y = M.data), m = this.observableFactory.build(h, y, "input"), r.inputs.set(h, m);
            break;
          }
          case "thread": {
            if (m = r.scene.inputs.get(h), m)
              return m;
            typeof M?.data < "u" && (y = M.data), m = this.observableFactory.build(h, y, "input"), r.scene.inputs.set(h, m);
            break;
          }
          case "scene": {
            if (m = t.inputs.get(h), m)
              break;
            typeof M?.data < "u" && (y = M.data), m = this.observableFactory.build(h, y, "input"), t.inputs.set(h, m);
            break;
          }
          case "entity": {
            if (m = e.inputs.get(h), m)
              break;
            typeof M?.data < "u" && (y = M.data), m = this.observableFactory.build(h, y, "input"), e.inputs.set(h, m);
            break;
          }
          default:
            throw this.logger.warn("unknown scope", k, name), new Error(`[ComponentFactory] unknown scope ${k}`);
        }
        return m.components.add(s), m;
      },
      createEvent: (u, l) => {
        o.type === "auto" && (o.uses.events = !0);
        let h;
        typeof u != "string" ? h = this.contextManager.nameFromNamespace(u.name, u.namespace, "event") : h = u;
        let y = l.data, k = l.scope ?? "scene", M;
        M = t.sceneDef.eventByName(h);
        const N = e.entityDef.eventByName(h);
        N && (M = N), M && (k = M.scope ?? k);
        let m;
        switch (k) {
          case "app": {
            if (m = r.events.get(h), m) return m;
            typeof M?.data < "u" && (y = M.data), m = this.observableFactory.build(h, y, "event"), r.events.set(h, m);
            break;
          }
          case "thread": {
            if (m = r.scene.events.get(h), m) return m;
            typeof M?.data < "u" && (y = M.data), m = this.observableFactory.build(h, y, "event"), r.scene.events.set(h, m);
            break;
          }
          case "scene": {
            if (m = t.events.get(h), m) return m;
            typeof M?.data < "u" && (y = M.data), m = this.observableFactory.build(h, y, "event"), t.events.set(h, m);
            break;
          }
          case "entity": {
            if (m = e.events.get(h), m) return m;
            typeof M?.data < "u" && (y = M.data), m = this.observableFactory.build(h, y, "event"), e.events.set(h, m);
            break;
          }
          default:
            throw this.logger.warn("unknown scope", k, h), new Error(`[ComponentFactory] unknown scope ${k}`);
        }
        return m.components.add(s), m;
      },
      createPath: (u) => {
      },
      createSignal: (u, l) => {
        o.type === "auto" && (o.uses.signals = !0);
        let h;
        typeof u != "string" ? h = this.contextManager.nameFromNamespace(u.name, u.namespace, "signal") : h = u;
        let y = l.data, k = l.scope ?? "scene", M;
        M = t.sceneDef.signalByName(h);
        const N = e.entityDef.signalByName(h);
        N && (M = N), M && (k = M.scope ?? k);
        let m;
        switch (k) {
          case "app": {
            if (m = r.signals.get(h), m) return m;
            m = this.observableFactory.build(h, y, "signal"), r.signals.set(h, m);
            break;
          }
          case "thread": {
            if (m = r.scene.signals.get(h), m) return m;
            m = this.observableFactory.build(h, y, "signal"), r.scene.signals.set(h, m);
            break;
          }
          case "scene": {
            if (m = t.signals.get(h), m) return m;
            m = this.observableFactory.build(h, y, "signal"), t.signals.set(h, m);
            break;
          }
          case "entity": {
            if (m = e.signals.get(h), m) return m;
            m = this.observableFactory.build(h, y, "signal"), e.signals.set(h, m);
            break;
          }
          default:
            throw this.logger.warn("unknown scope", k, h), new Error(`[ComponentFactory] unknown scope ${k}`);
        }
        return m.components.add(s), m;
      }
    };
  }
};
U.objectName = "NewebComponentFactory", U.parentSelectorMatcher = /^([^\:]+)::/, U.childSelectorMatcher = /::select\(([^)]+)\)/;
let Gt = U;
const Q = class Q {
  constructor(t, e, n, s) {
    this.componentConnectionMap = /* @__PURE__ */ new Map(), this.connectionTypeMap = /* @__PURE__ */ new Map(), this.id = 0, this.id = t, this.contextManager = e, this.componentLoader = n, this.resourceFactory = s, this.logger = e.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Q.objectName;
  }
  buildComponentConnection(t) {
    if (!t || !t.href)
      throw this.logger.warn("path is missing"), new Error("[ConnectionFactory] warning path is missing");
    if (t.type !== "component")
      throw this.logger.warn("path is not a component path"), new Error("[ConnectionFactory] warning path is not a component path");
    const e = t.href;
    let n = this.componentConnectionMap.get(e);
    if (!n) {
      n = new ee(
        this.contextManager.createId(this),
        this.contextManager,
        this.componentLoader,
        this.resourceFactory,
        t
      ), n.load(), this.componentConnectionMap.set(e, n);
      let s = this.connectionTypeMap.get("component");
      s || (s = /* @__PURE__ */ new Set(), this.connectionTypeMap.set("component", s)), s.add(e);
    }
    return n;
  }
};
Q.objectName = "NewebConnectionFactory";
let Jt = Q;
const q = class q {
  constructor(t, e) {
    this.uiComponentManager = /* @__PURE__ */ new Map(), this.uiComponentManagerCustom = /* @__PURE__ */ new Map(), this.methods = /* @__PURE__ */ new Map(), this.id = 0, this.id = t, this.contextManager = e, this.logger = this.contextManager.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return q.objectName;
  }
  buildUiComponent(t, e, n) {
    return new he(
      this.contextManager.createId(this),
      this.contextManager,
      this.componentFactory,
      this,
      e,
      n,
      t
    );
  }
};
q.objectName = "NewebUiComponentFactory";
let Kt = q;
const _ = class _ {
  constructor(t, e, n, s, i) {
    this.id = 0, this.id = t, this.contextManager = e, this.rpcFactory = n, this.websocketFactory = s, this.httpFactory = i;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return _.objectName;
  }
  build(t) {
    if (this.serverClientCommunication) return this.serverClientCommunication;
    const e = this.websocketFactory.build(), n = this.httpFactory.build();
    return this.serverClientCommunication = new me(
      this.id,
      this.contextManager,
      t,
      e,
      n
    ), n.communication = this.serverClientCommunication, e.communication = this.serverClientCommunication, t.addWebSocket = e.addWebSocket.bind(e), t.httpEmitter = n.requestHandler.bind(n), this.serverClientCommunication.emit = t.emit.bind(t), this.serverClientCommunication;
  }
};
_.objectName = "NewebServerClientCommunicationFactory";
let Vt = _;
const tt = class tt {
  constructor(t, e) {
    this.id = 0, this.id = t, this.contextManager = e;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return tt.objectName;
  }
  build(t, e, n) {
    const s = this.contextManager.getLogger(this);
    return new pe(
      this.contextManager.createId(this),
      t,
      s,
      e,
      n
    );
  }
};
tt.objectName = "NewebObservableFactory";
let Xt = tt;
const et = class et {
  constructor(t, e) {
    this.id = 0, this.id = t, this.contextManager = e;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return et.objectName;
  }
  buildFromDef(t) {
    const e = new P(this.contextManager.createId(this), this.contextManager, t);
    return new W(this.contextManager.createId(this), e);
  }
  build() {
    const t = {
      uid: this.contextManager.createId(this)
    }, e = new P(this.contextManager.createId(this), this.contextManager, t);
    return new W(this.contextManager.createId(this), e);
  }
};
et.objectName = "NewebEntityFactory";
let Yt = et;
const nt = class nt {
  constructor(t, e, n, s, i, r) {
    this.id = 0, this.id = t, this.contextManager = e, this.resourceFactory = n, this.sceneLoader = s, this.resourceLoader = i, this.libraryLoader = r, this.logger = e.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return nt.objectName;
  }
  buildRoot(t) {
    if (this.contextManager.root)
      return this.logger.debug("root path is already created", t.href), this.contextManager.root;
    const e = this.contextManager.app;
    if (e.pathUrlMap.has(t.href))
      return this.logger.debug("scene is already loaded", t.href), e.pathUrlMap.get(t.href);
    const n = new z(
      this.contextManager.createId(this),
      this.contextManager,
      this.resourceFactory,
      this.sceneLoader,
      this.resourceLoader,
      this.libraryLoader,
      t,
      "root"
    );
    return this.contextManager.root = n, n;
  }
  buildFromUrl(t, e, n) {
    const i = this.contextManager.app.pathUrlMap.get(t.href);
    if (i)
      return i.name !== e && this.logger.warn(
        "try to load same url with different names",
        e,
        t
      ), i;
    const r = n.pathByName(e);
    return new z(
      this.contextManager.createId(this),
      this.contextManager,
      this.resourceFactory,
      this.sceneLoader,
      this.resourceLoader,
      this.libraryLoader,
      t,
      e,
      r
    );
  }
};
nt.objectName = "NewebPathFactory";
let Zt = nt;
const st = class st {
  constructor(t, e) {
    this.id = 0, this.resourceDataMap = /* @__PURE__ */ new Map(), this.id = t, this.contextManager = e, this.logger = e.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return st.objectName;
  }
  addResource(t) {
    const e = this.contextManager.nameFromNamespace(t.name, t.namespace, "resource");
    if (!e) {
      this.logger.warn("name of resource is missing", t);
      return;
    }
    this.resourceDataMap.set(e, t);
  }
};
st.objectName = "NewebResourceDefFactory";
let Qt = st;
const it = class it {
  constructor(t, e, n, s) {
    this.id = 0, this.resourceUrlsNotLoaded = /* @__PURE__ */ new Set(), this.resourceExtensions = /* @__PURE__ */ new Map(), this.knownUrls = /* @__PURE__ */ new Set(), this.id = t, this.contextManager = e, this.observableFactory = n, this.ResourceDefFactory = s, this.logger = e.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return it.objectName;
  }
  add(t, e) {
    let n = this.contextManager.nameFromNamespace(e.name, e.namespace, "resource");
    if (!n)
      throw this.logger.warn(
        "resource definition without name not allowed",
        e
      ), new Error(
        "[ResourceFactory] resource definition without name not allowed"
      );
    const s = e.scope ?? "scene";
    let i;
    switch (s) {
      case "scene":
        i = t.resources.get(n);
        break;
      case "thread":
        i = this.contextManager.app.scene.resources.get(n);
        break;
      case "app":
        i = this.contextManager.app.resources.get(n);
        break;
      default:
        throw this.logger.warn("Unknown resource scope", s, e), new Error("[ResourceFactory] Unknown resource scope");
    }
    if (i)
      return i.add(e), i;
    const r = this.observableFactory.build(
      n,
      e.data,
      "resource"
    );
    switch (i = new H(
      this.contextManager.createId(this),
      this.contextManager,
      this.ResourceDefFactory,
      r
    ), s) {
      case "scene":
        t.resources.set(n, i);
        break;
      case "thread":
        this.contextManager.app.scene.resources.set(n, i);
        break;
      case "app":
        this.contextManager.app.resources.set(n, i);
        break;
    }
    return i;
  }
  registerResource(t) {
    if (!(!t || !t.size))
      for (const e of t) {
        let n = this.contextManager.nameFromNamespace(e.name, e.namespace, "resourceDefinition"), s;
        const i = e.scope ?? "thread";
        switch (i) {
          case "thread":
            s = this.contextManager.app.scene.resources.get(n);
            break;
          case "app":
            s = this.contextManager.app.resources.get(n);
            break;
          default:
            throw this.logger.warn("Unknown resource scope", i, e), new Error("[ResourceFactory] Unknown resource scope");
        }
        const r = e.tools.editor, o = r.type;
        let a;
        switch (o) {
          case "string":
            a = r.required?.default;
            break;
          case "number":
            a = r.required?.default;
            break;
          case "boolean":
            a = r.required?.default;
            break;
        }
        const c = {
          type: "inline",
          name: e.name,
          data: a
        };
        if (e.namespace && (c.namespace = e.namespace), e.runtime && (c.runtime = e.runtime), e.scope && (c.scope = e.scope), e.id && (c.id = e.id), e.extensions && this.resourceExtensions.set(e.extensions, e), s)
          return s.add(c), s;
        switch (s = new H(
          this.contextManager.createId(this),
          this.contextManager,
          this.ResourceDefFactory,
          this.observableFactory.build(n, c, "resource"),
          e
        ), i) {
          case "thread":
            this.contextManager.app.scene.resources.set(n, s);
            break;
          case "app":
            this.contextManager.app.resources.set(n, s);
            break;
        }
      }
  }
  registerDefinitionUrl(t) {
    t && (this.knownUrls.has(t) || this.resourceUrlsNotLoaded.add(t));
  }
  getResource(t, e, n) {
    const s = n.scope ?? "scene";
    let i = this.contextManager.nameFromNamespace(n.name, n.namespace, "resource");
    switch (s) {
      case "scene":
        return t.resources.get(i);
      case "entity":
        return e.resources.get(i);
      case "app":
        return this.contextManager.app.resources.get(i);
      case "thread":
        return this.contextManager.app.scene.resources.get(i);
      default:
        throw this.logger.warn("unknown resource scope", n.scope), new Error(`[ComponentFactory] unknown resource scope ${n.scope}`);
    }
  }
};
it.objectName = "NewebResourceFactory";
let qt = it;
const rt = class rt {
  constructor(t, e) {
    this.id = 0, this.id = t, this.contextManager = e;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return rt.objectName;
  }
  buildFromSceneDef(t, e) {
    const n = new re(
      this.contextManager.createId(this),
      this.contextManager,
      t
    );
    return n.sceneUrl = e?.resourceUrl, n.path = e, n;
  }
};
rt.objectName = "NewebSceneDefFactory";
let _t = rt;
class en {
  constructor() {
    this.entityMap = /* @__PURE__ */ new Map(), this.componentDefsApp = /* @__PURE__ */ new Set(), this.componentDefsScene = /* @__PURE__ */ new Map(), this.componentDefsEntity = /* @__PURE__ */ new Map(), this.componentDefsThread = /* @__PURE__ */ new Set();
  }
}
const ot = class ot {
  constructor(t, e, n, s, i, r, o, a, c, p, f, C, F, b, v) {
    this.id = 0, this.app = void 0, this.componentDefFactory = (d, u) => new ne(this.contextManager.createId(this), this.contextManager, d, u), this.id = t, this.contextManager = e, this.runtime = n, this.connectionFactory = i, this.componentFactory = s, this.pathFactory = r, this.sceneDefFactory = o, this.entityFactory = a, this.rpcFactory = c, this.observableFactory = p, this.eventConnectionFactory = f, this.libraryLoader = C, this.resourceFactory = b, this.resourceLoader = F, this.configFactory = v, this.threadName = this.contextManager.threadName, this.logger = this.contextManager.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return ot.objectName;
  }
  buildFromDef(t) {
    const e = new L(
      this.contextManager.createId(this),
      t,
      this.eventConnectionFactory
    ), n = t.eventMap;
    if (!n)
      return e;
    for (const [s, i] of n)
      if (typeof i.data > "u" || i.data === null) {
        const o = this.observableFactory.build(s, i.data === null ? null : void 0, "signal");
        e.signals.set(s, o);
      } else {
        const o = this.observableFactory.build(s, i.data, "event");
        e.events.set(s, o);
      }
    return e;
  }
  build(t) {
    const e = {
      version: "1.0.0",
      type: "root",
      name: t,
      namespace: {
        name: "neweb",
        version: "1.0.0"
      },
      commands: {
        engine: ["started Time", Date.now()]
      }
    }, n = this.sceneDefFactory.buildFromSceneDef(e);
    return new L(
      this.contextManager.createId(this),
      n,
      this.eventConnectionFactory
    );
  }
  async buildRoot(t) {
    const e = this.pathFactory.buildRoot(t), n = await e.load();
    return n ? this.buildSceneDef(e, n) : (this.logger.warn("failed to load scene definition", t), !1);
  }
  async buildSceneDef(t, e, n) {
    let s = e?.name;
    if (!e || !s)
      return this.logger.warn("invalid scene definition, name is missing", e), !1;
    s = this.contextManager.nameFromNamespace(s, e.namespace, "scene");
    const i = this.app;
    if (i.sceneMap.has(s)) return !0;
    const r = e.config?.runtime;
    if (r && this.runtime !== r)
      return !0;
    try {
      const o = this.sceneDefFactory.buildFromSceneDef(e, t);
      i.mainScene || this.configureFromSceneDef(o);
      const a = this.contextManager.communication, c = e.config?.thread;
      if (c && !n) {
        const d = c.name;
        if (!d && this.threadName !== "main" || d && this.threadName !== d)
          return await a.loadSceneInThread(t, e), !0;
      }
      const p = new L(
        this.contextManager.createId(this),
        o,
        this.eventConnectionFactory
      );
      i.mainScene || (i.mainScene = p), i.sceneMap.set(p.name, p), p.path = t;
      const f = this.createPathMap(o, "component"), C = this.createBuildScope(p, f);
      if (!C)
        return this.logger.warn("something went wrong while parsing the scene", f), !1;
      if (o.inputMap)
        for (const [d, u] of o.inputMap) {
          let l;
          const h = u.scope ?? "scene", y = u.data;
          switch (h) {
            case "app": {
              l = i.inputs.get(d), l ? l.emit(y) : l = this.observableFactory.build(d, y, "input");
              break;
            }
            case "thread": {
              l = i.scene.inputs.get(d), l ? l.emit(y) : l = this.observableFactory.build(d, y, "input");
              break;
            }
            case "scene": {
              l = p.inputs.get(d), l ? l.emit(y) : l = this.observableFactory.build(d, y, "input");
              break;
            }
            default:
              this.logger.warn(`scope for input not allowed as scene scope: ${h}`);
          }
        }
      if (o.eventMap)
        for (const [d, u] of o.eventMap) {
          let l;
          const h = u.scope ?? "scene", y = u.data;
          switch (h) {
            case "app": {
              l = i.events.get(d), l ? l.emit(y) : l = this.observableFactory.build(d, y, "event");
              break;
            }
            case "thread": {
              l = i.scene.events.get(d), l ? l.emit(y) : l = this.observableFactory.build(d, y, "event");
              break;
            }
            case "scene": {
              l = p.events.get(d), l ? l.emit(y) : l = this.observableFactory.build(d, y, "event");
              break;
            }
            default:
              this.logger.warn(`scope for input not allowed as scene scope: ${h}`);
          }
        }
      if (o.signalMap)
        for (const [d, u] of o.signalMap) {
          let l;
          const h = u.scope ?? "scene", y = u.data;
          switch (h) {
            case "app": {
              l = i.signals.get(d), l || (l = this.observableFactory.build(d, y, "signal"));
              break;
            }
            case "thread": {
              l = i.scene.signals.get(d), l || (l = this.observableFactory.build(d, y, "signal"));
              break;
            }
            case "scene": {
              l = p.signals.get(d), l || (l = this.observableFactory.build(d, y, "signal"));
              break;
            }
            default:
              this.logger.warn(`scope for input not allowed as scene scope: ${h}`);
          }
        }
      const F = this.createPathMap(o, "library");
      for (const d of F.values())
        d.load();
      const b = this.createPathMap(o, "uiComponent");
      for (const d of b.values())
        d.load();
      for (const d of f.values())
        switch (d.type) {
          case "component":
            const u = this.connectionFactory.buildComponentConnection(d);
            await this.componentFactory.registerConnection(u), this.resourceLoader.loadResourceFromComponentApi(u), this.libraryLoader.loadLibraryFromComponentApi(u);
            break;
        }
      const v = /* @__PURE__ */ new Set();
      for (const d of C.componentDefsApp) {
        if (i.components.has(d.selector)) continue;
        const u = this.componentFactory.createMeta(d.componentDef.component), l = await this.componentFactory.createComponent(p, i.entity, d, u);
        i.components.set(d.selector, l), l.onInit && (l.lazy.onInit ? await l.onInit() : l.onInit()), v.add(l);
      }
      for (const d of C.componentDefsThread) {
        if (i.scene.components.has(d.selector)) continue;
        const u = this.componentFactory.createMeta(d.componentDef.component), l = await this.componentFactory.createComponent(p, i.entity, d, u);
        i.scene.components.set(d.selector, l), l.onInit && (l.lazy.onInit ? await l.onInit() : l.onInit()), v.add(l);
      }
      for (const [d, u] of C.componentDefsScene) {
        if (p.components.has(u.selector)) continue;
        const l = this.componentFactory.createMeta(u.componentDef.component), h = await this.componentFactory.createComponent(p, d, u, l);
        p.components.set(u.selector, h), d.components.set(u.selector, h), h.onInit && (h.lazy.onInit ? await h.onInit() : h.onInit()), v.add(h);
      }
      for (const [d, u] of C.componentDefsEntity) {
        const l = this.componentFactory.createMeta(d.componentDef.component), h = await this.componentFactory.createComponent(p, u, d, l);
        p.components.set(d.selector, h), u.components.set(d.selector, h), h.onInit && (h.lazy.onInit ? await h.onInit() : h.onInit()), v.add(h);
      }
      for (const d of v)
        this.componentFactory.waitingForUidComponentMap.has(d) || d.onReady && (d.lazy.onReady ? await d.onReady() : d.onReady());
      if (a.updateHostMethods(), p.initializeConnection(), p.sceneDef.pathsByType("scene")?.size > 0)
        return await this.loadChildScenes(p);
    } catch (o) {
      return this.logger.error("failed to load child scenes", o), !1;
    }
    return !0;
  }
  async loadSceneDefs(t, e) {
    const n = await t.load();
    if (!n)
      return this.logger.warn("failed to load scene definition"), !1;
    const s = this.contextManager.nameFromNamespace(n.name, n.namespace, "scene");
    return e !== s ? (this.logger.warn("scene name mismatch", e, s), !1) : (this.app.sceneMap.has(s) && this.logger.debug("scene is already loaded", s), !0);
  }
  async loadChildScenes(t) {
    const e = this.createPathMap(t.sceneDef, "scene");
    if (!(await Promise.all(
      Array.from(e.entries()).map(
        ([i, r]) => this.loadSceneDefs(r, i)
      )
    )).every(Boolean))
      return this.logger.warn("failed to load all child scenes files"), !1;
    for (const [i, r] of e) {
      const o = await r.load();
      if (!await this.buildSceneDef(r, o))
        return this.logger.warn("failed to build child scene", i, o, r.resourceUrl.href), !1;
    }
    return !0;
  }
  createPathMap(t, e) {
    const n = t.sceneUrl, s = /* @__PURE__ */ new Map(), i = t.pathsByType(e), r = t.getBase(e);
    if (!i) return s;
    for (const [o, a] of i) {
      if (!a.href) continue;
      const c = ve(a.href);
      let p = `${a.href.replace(c, "")}`, f;
      if (r) {
        const F = ve(n.href);
        p ? p = `${n.href.replace(F, "")}` + p : p = `${n.href.replace(F, "") + r}`;
      }
      p ? f = new URL(c, p) : f = new URL(a.href, this.contextManager.root._url);
      const C = this.pathFactory.buildFromUrl(f, o, t);
      s.set(o, C);
    }
    return s;
  }
  configureFromSceneDef(t) {
    if (this.configFactory.setMainScene(t), t.fileExtensions && (this.contextManager.fileExtensions = t.fileExtensions), !this.contextManager.isWorker && t.mode)
      switch (this.contextManager.mode = t.mode, t.mode) {
        case "prod":
          this.logger.debug(`Switched to production ${t.name} ${t.sceneUrl?.href}`);
          break;
        default:
          this.logger.warn(`switched to ${t.mode} without any effect`);
      }
  }
  createBuildScope(t, e) {
    const n = t.sceneDef, s = n.base, i = new en();
    let r = s?.module;
    r || (r = t.path.href);
    const o = t.entityDefs ?? [], a = this.contextManager.config.maxEntitySize, c = [...o];
    let p, f = 0;
    const C = /* @__PURE__ */ new Set();
    for (; c.length > 0; ) {
      const F = c.pop(), b = this.entityFactory.buildFromDef(F);
      if (t.entities.set(b.id, b), f++, f > a) {
        this.logger.warn(`Max Entity Size reached ${a}, please split your entities into smaller chunks! or change the host config.`, n.sceneDef);
        return;
      }
      if (F.uid && C.has(F.uid)) {
        this.logger.warn("entity with same uid detected", F.uid, n.sceneDef);
        return;
      }
      if (b.parent = p, p = b, F.uid && t.entityUidMap.set(F.uid, b), i.entityMap.set(b.id, b), t.entities.set(b.id, b), F.components)
        for (const v of F.components) {
          let d;
          if (typeof v.component != "string" ? d = this.contextManager.nameFromNamespace(v.component.name, v.component.namespace, "component") : d = this.contextManager.newebParentComponentNameFromSelector(v.component), !d) continue;
          const u = v.config;
          if (u && u.runtime && this.runtime !== u.runtime) {
            this.logger.debug("skipped component def with other runtime", v);
            continue;
          }
          if (!e.has(d)) {
            this.logger.warn("path is missing", n.name, d, v, n);
            continue;
          }
          const l = u?.scope ?? "entity", h = this.componentDefFactory(
            v,
            e.get(d)
          );
          switch (l) {
            case "app":
              i.componentDefsApp.add(h);
              break;
            case "thread":
              i.componentDefsThread.add(h);
              break;
            case "scene":
              i.componentDefsScene.set(b, h), b.componentDefs.set(h.selector, h);
              break;
            case "entity":
              i.componentDefsEntity.set(h, b), b.componentDefs.set(h.selector, h);
              break;
            default:
              this.logger.warn("unknown scope type", l, h);
          }
        }
    }
    return i;
  }
  async destroyScene(t) {
    try {
      for (const e of t.components.values())
        e.onDestroy && await e.onDestroy();
      t.components.clear();
    } catch (e) {
      this.logger.warn("something went wrong on Destroy", e);
    }
  }
};
ot.objectName = "NewebSceneFactory";
let te = ot;
const at = class at {
  constructor(t, e, n, s, i) {
    this.id = 0, this.componentInfoMap = /* @__PURE__ */ new Map(), this.id = t, this.contextManager = e, this.componentLoader = n, this.resourceFactory = s, this.path = i, this.logger = this.contextManager.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return at.objectName;
  }
  get componentApi() {
    return this._componentApi;
  }
  get componentMap() {
    return this._componentApi?.childComponents;
  }
  get mainComponent() {
    return this._componentApi?.mainComponent;
  }
  get mainComponentName() {
    return this._mainComponentName;
  }
  get isRightRuntime() {
    return this._isRightRuntime;
  }
  get resources() {
    return this._componentApi?.resources;
  }
  get methods() {
    return this._methods;
  }
  async load() {
    if (this._componentApi) return this._componentApi;
    if (!(!this.path || !this.path.resourceUrl)) {
      if (this._isLoaded) return this._componentApi;
      try {
        const t = await this.componentLoader.loadComponentFromUrl(
          this.path.resourceUrl
        ), e = t.runtime;
        e ? this._isRightRuntime = e === this.contextManager.runtime : this._isRightRuntime = !0, this._isLoaded = !0, this._componentApi = t, this._mainComponentName = t.mainComponent.config.name, t.methods.size > 0 && (this._methods = new Set(t.methods), t.methods.clear());
      } catch (t) {
        this.logger.warn("could not load Component from connection", t);
        return;
      }
      return this._componentApi;
    }
  }
  createInfo(t) {
    if (!this._componentApi) return;
    const e = this._componentApi;
    let n = this.componentInfoMap.get(t);
    if (n) return n;
    let { component: s, config: i } = e.mainComponent;
    if (this._mainComponentName || (this._mainComponentName = this.contextManager.nameFromNamespace(i.name, i.namespace, "component")), i.name !== t && (i = e.configs.get(t), s = e.childComponents.get(t)), !s)
      throw this.logger.warn(
        "something goes wrong can not find regiered component anymore",
        t,
        e.childComponents
      ), new Error(
        "something goes wrong can not find regiered component anymore"
      );
    let r, o;
    if (Ue(s))
      r = "AsyncFunction", o = s.constructor.name;
    else if (qe(s))
      r = "Class", o = s.constructor.name;
    else if (Se(s))
      r = "function", o = s.constructor.name;
    else {
      this.logger.warn("component must be a function, async function or class", s);
      return;
    }
    return n = {
      get url() {
        return e.url();
      },
      get objectName() {
        return o;
      },
      id: this.contextManager.createId(this),
      version: e.version(),
      name: t,
      config: i,
      componentType: r,
      componentConstructor: s,
      namespace: i.namespace,
      runtime: e.runtime
    }, this.componentInfoMap.set(t, n), n;
  }
};
at.objectName = "NewebComponentConnection";
let ee = at;
class nn {
  constructor(t) {
    this._stage = "processing", this.sync = t;
  }
  get state() {
    return this._stage;
  }
  get serialized() {
    return {
      action: "result",
      data: this.data,
      errors: this.errors,
      resultAction: this.resultAction
    };
  }
  set stage(t) {
    this._stage === "processing" && (this._stage = t, this.resolve && this.resolve({
      error: this.errors,
      data: this.data
    }));
  }
  async onComplete() {
    if (this._stage === "completed")
      return {
        error: this.errors,
        data: this.data
      };
    if (this.promise)
      return this.promise;
    const { promise: t, resolve: e } = Promise.withResolvers();
    return this.promise = t, this.resolve = e, t;
  }
}
const ct = class ct {
  constructor(t, e, n, s) {
    this.id = 0, this.id = t, this.contextManager = e, this.componentDef = n;
    const i = n.component;
    this.name = i, typeof i != "string" && (this.name = this.contextManager.nameFromNamespace(i.name, i.namespace, "component"), i.child ? this.selector = `${this.name}::select(${i.child})` : this.selector = `${this.name}::default`), this.path = s, this.uid = n.uid;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return ct.objectName;
  }
  get runtime() {
    return this.componentDef.config?.runtime;
  }
  get scope() {
    return this.componentDef.config?.scope;
  }
  get componentDefName() {
    return this.componentDef.component;
  }
};
ct.objectName = "NewebComponentDef";
let ne = ct;
class ke {
  constructor(t) {
    this.id = 0, this.lazy = {
      onInit: !1,
      onReady: !1,
      onDestroy: !1
    }, this.id = t;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return this.name;
  }
}
const ht = class ht {
  constructor(t, e) {
    this.id = 0, this.id = t, this.libraryFactory = e;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return ht.objectName;
  }
  get(t) {
    const e = this.libraryFactory.getLibraryName(t);
    return this.libraryFactory.libraries.get(e)?.library;
  }
};
ht.objectName = "NewebLibraryObject";
let se = ht;
const lt = class lt {
  constructor(t, e, n, s, i) {
    this.resultFactory = (r) => new nn(r), this.connected = !1, this.results = /* @__PURE__ */ new Map(), this.threads = /* @__PURE__ */ new Set(), this.id = 0, this.mode = "prod", this.hostMethodsEmitted = !1, this.registeredHostMethods = /* @__PURE__ */ new Set(), this.unregisteredMethodItems = /* @__PURE__ */ new Set(), this.knownThreads = /* @__PURE__ */ new Map(), this.threadScenes = /* @__PURE__ */ new Map(), this.id = t, this.contextManager = e, this.workerFactory = n, this.rpcFactory = s, this.engineId = this.contextManager.engineId, this.threadName = this.contextManager.threadName, this.app = this.contextManager.app, this.isWorker = this.contextManager.isWorker, this.logger = this.contextManager.getLogger(this), this.connection = this.workerFactory.workerConnection, this.threadManagerId = i.options?.worker?.threadManagerId ?? crypto.randomUUID();
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return lt.objectName;
  }
  get hostMethods() {
    return this.rpcFactory.hostMethods;
  }
  get remoteMethods() {
    return this.rpcFactory.remoteMethods;
  }
  get httpConnection() {
    return this.serverClientCommunication.httpConnection;
  }
  get websocketConnection() {
    return this.serverClientCommunication.websocketConnection;
  }
  updateConfig(t) {
    if (this.isWorker) {
      !t.isHost && t.options?.worker && (this.serverClientCommunication.clientId = t.options.worker.clientId);
      return;
    }
    t && (this.config = t, this.mode = t.mode, t.engineId && (this.engineId = t.engineId, this.rpcFactory.engineId = this.engineId, this.serverClientCommunication.engineId = this.engineId), this.singleThreaded = t.singleThreaded, this.serverClientCommunication.hostUrl = t.hostUrl, this.serverClientCommunication.hostWsUrl = t.hostWsUrl, (this.mode === "prod" || this.mode === "staging") && (this.serverClientCommunication.guardActive = !0), t.isHost && !this.serverClientCommunication.isHost && (this.serverClientCommunication.mode = "host"), t.isHost || (this.serverClientCommunication.mode = "client"));
  }
  emitThreadMessage(t) {
    this.emit(t.data);
  }
  updateHostMethods() {
    let t = !1, e = this.createUpdateMethodsMap();
    if (t = !!e, !t || (t = !this.isWorker && !this.singleThreaded && this.workerFactory.hasWorker && !!this.threadManagerId, !t))
      return;
    let n = { ...this.rpcFactory.remoteMethods };
    n[this.engineId] = this.rpcFactory.hostMethods, this.hostMethodsEmitted = !0, this.emit({
      from: this.engineId,
      to: this.threadManagerId,
      command: {
        action: "updateRemote",
        remote: {
          methods: e,
          components: {}
        }
      }
    }).onComplete().then(() => {
      this.unregisteredMethodItems.clear();
    });
  }
  emit(t) {
    this.logger.debug("Emitting message", t);
    let e = t.sync;
    e || (t.sync = crypto.randomUUID(), e = t.sync);
    let n = this.results.get(e);
    return n && n.stage === "processing" || (n || (n = this.resultFactory(t.sync), t.command.action !== "result" && (n.resultAction = t.command.action)), this.results.set(e, n), this.router(t)), n;
  }
  router(t) {
    const e = t.to;
    if (e === this.threadName || e === this.engineId)
      return this.logger.debug(`Routing message to self ${this.engineId}`, t), this.onMessage(t);
    if (this.threads.has(e))
      return this.logger.debug("Routing message to thread", t), this.singleThreaded ? this.onMessage(t) : this.connection.dispatchEvent(t);
    if (!this.serverClientCommunication.router(t) && (this.logger.warn("No thread found for message", t), this.results.has(t.sync))) {
      const s = this.results.get(t.sync);
      s && (s.errors = s.errors ? [...s.errors, "thread not found"] : ["thread not found"], s.stage = "failed"), this.results.delete(t.sync);
    }
  }
  async loadSceneInThread(t, e) {
    const n = e.config?.thread?.name;
    n && n !== this.threadName && (this.singleThreaded || this.isWorker ? this.loadSingleThreaded(t, e, n) : await this.loadMultiThreaded(t, n));
  }
  createUpdateMethodsMap() {
    let t = {};
    t[this.engineId] = {};
    for (const [e, n] of Object.entries(this.rpcFactory.hostMethods))
      this.registeredHostMethods.has(e) || (this.unregisteredMethodItems.add(n), t[this.engineId][e] = n);
    return this.unregisteredMethodItems.size > 0 ? t : void 0;
  }
  onUpdateRemote(t) {
    this.logger.debug("onUpdateRemote", t);
  }
  loadSingleThreaded(t, e, n) {
    this.threadScenes.has(n) || (this.threadScenes.set(n, e), this.sceneFactory.buildSceneDef(t, e, !0));
  }
  async loadMultiThreaded(t, e) {
    let n = this.knownThreads.get(e), s;
    n || (n = crypto.randomUUID(), s = n, this.knownThreads.set(e, n), this.threads.add(n)), this.workerFactory.hasWorker || await this.buildThreadManager(this.threadManagerId);
    let i;
    s && (i = this.emit({
      from: this.engineId,
      to: this.threadManagerId,
      command: {
        action: "createThread",
        threadId: s,
        thread: e
      }
    })), i && await i.onComplete(), i = this.emit({
      from: this.engineId,
      to: n,
      command: {
        action: "loadSceneFromUrl",
        sceneUrl: t.resourceUrl.href
      }
    }), await i.onComplete(), i.state === "failed" ? this.logger.warn("Scene loaded failed", i.errors) : this.logger.debug("Scene loaded successfully", i.data);
  }
  async buildThreadManager(t) {
    this.connection = await this.workerFactory.build();
    let e = this.createUpdateMethodsMap() ?? {};
    this.hostMethodsEmitted || (e = { ...e, ...this.rpcFactory.methodsFromHost }, this.hostMethodsEmitted = !0);
    const n = {
      from: this.contextManager.engineId,
      to: this.workerFactory.threadManagerName,
      command: {
        action: "createThreadManager",
        newebFactoryUrl: this.contextManager.newebFactory.url,
        newebUrl: this.contextManager.engineUrl,
        newebId: this.engineId,
        threadManagerId: t,
        remote: {
          methods: e,
          components: {}
        },
        config: this.config.config
      }
    };
    this.unregisteredMethodItems.clear(), this.threads.add(t), this.threads.add(this.workerFactory.threadManagerName);
    let s = this.emit(n);
    if (await s.onComplete(), this.logger.debug("ThreadManager Worker created", s), s.state === "failed") {
      this.logger.warn("Scene loaded failed", s.errors);
      return;
    }
    const i = s.data;
    return this.threadManagerId = i.engineId, this.threads.add(this.threadManagerId), this.logger.debug("Scene loaded successfully", s.data), this.unregisteredMethodItems.size > 0 && (this.emit({
      from: this.engineId,
      to: this.threadManagerId,
      command: {
        action: "updateRemote",
        remote: {
          methods: this.createUpdateMethodsMap(),
          components: {}
        }
      }
    }), this.unregisteredMethodItems.clear()), this.connection;
  }
  onMessage(t) {
    const e = t.command;
    switch (e.action) {
      case "result":
        const s = t.sync, i = this.results.get(s);
        i && (this.results.delete(s), i.errors = e.errors, i.data = e.data, i.stage = "completed");
        break;
      case "callMethod": {
        this.callMethod(t);
        break;
      }
      case "updateRemote": {
        this.onUpdateRemote(t);
        break;
      }
      case "loadSceneFromUrl": {
        this.loadSceneFromUrl(t);
        break;
      }
      default:
        this.logger.warn(
          "unhandled command from dispatcher"
        );
    }
  }
  async loadSceneFromUrl(t) {
    const e = t.command.sceneUrl;
    if (!e) {
      if (this.logger.warn("loadSceneFromUrl: missing URL", t), t.sync) {
        const n = this.createMessageResult("loadSceneFromUrl", t, t.from, ["Missing scene URL"]);
        return this.router(n);
      }
      return;
    }
    try {
      const n = new URL(e);
      let s;
      const i = this.pathFactory.buildRoot(n);
      if (this.isWorker && (s = await i.load(), s.config.thread.name !== this.threadName && (s = void 0)), !s) {
        if (this.logger.warn("loadSceneFromUrl: scene not found", t), t.sync) {
          const o = this.createMessageResult("loadSceneFromUrl", t, t.from, ["Scene not found"]);
          return this.router(o);
        }
        return;
      }
      if (!await this.sceneFactory.buildSceneDef(i, s)) {
        if (this.logger.warn("loadSceneFromUrl: failed to build scene", t), t.sync) {
          const o = this.createMessageResult("loadSceneFromUrl", t, t.from, ["Failed to build scene"]);
          return this.router(o);
        }
        return;
      }
      if (t.sync) {
        const o = this.createMessageResult("loadSceneFromUrl", t, t.from);
        return this.router(o);
      }
    } catch (n) {
      if (this.logger.error("loadSceneFromUrl: error loading scene", n), t.sync) {
        const s = this.createMessageResult("loadSceneFromUrl", t, t.from, ["Error loading scene"]);
        return this.router(s);
      }
    }
  }
  async callMethod(t) {
    if (t.sync) {
      const e = this.rpcFactory.getMethod(t.command.method, { local: !0 });
      if (!e) {
        const i = this.createMessageResult("callMethod", t, t.from, ["Method not found"]);
        this.router(i);
        return;
      }
      let n;
      e.isAsync ? n = await e.call(t.command.params) : n = e.callSync(t.command.params);
      const s = this.createMessageResult("callMethod", t, t.from, n);
      this.router(s);
    }
  }
  createMessageResult(t, e, n, s, i) {
    const r = {
      from: this.engineId,
      to: n,
      sync: e.sync,
      command: {
        action: "result",
        resultAction: t,
        data: s,
        errors: i
      }
    };
    return e.clientId && (r.clientId = e.clientId), r;
  }
};
lt.objectName = "NewebCommunication";
let ie = lt;
const dt = class dt {
  constructor(t, e, n) {
    switch (this.id = 0, this.id = t, this.contextManager = e, this.sceneDef = n, this.name = this.contextManager.nameFromNamespace(n.name, n.namespace, "scene"), this.logger = this.contextManager.getLogger(this), this.sceneType = n.type, this.sceneType) {
      case "parent":
        this.configureParent(n);
        break;
      case "child":
        this.configureParent(n);
        break;
      case "connections":
        this.configureConnection(n);
        break;
      default:
        this.logger.warn("unknown scene type", n);
    }
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return dt.objectName;
  }
  get entities() {
    return this.sceneDef.entities;
  }
  get base() {
    return this.sceneDef.base;
  }
  connectionByAction(t) {
    return this.connectionMap?.get(t);
  }
  inputByName(t) {
    return this.inputMap?.get(t);
  }
  pathByName(t) {
    return this.pathMap?.get(t);
  }
  eventByName(t) {
    return this.eventMap?.get(t);
  }
  signalByName(t) {
    return this.signalMap?.get(t);
  }
  pathsByType(t) {
    return this.pathTypeMap?.get(t);
  }
  getBase(t) {
    return this.baseMap?.get(t);
  }
  configureConnection(t) {
    if (t.connections) {
      this.connectionMap = /* @__PURE__ */ new Map();
      for (const e of t.connections) {
        const n = this.contextManager.nameFromNamespace(e.name, e.namespace, "connection");
        this.connectionMap.set(n, e);
      }
    }
  }
  configureParent(t) {
    const e = t.config;
    if (e && (e.fileExtensions && (this.fileExtensions = e.fileExtensions), e.clientConfig && (this.host = e.clientConfig.host), e.isHost && (this.isHost = e.isHost), this.mode = e.mode), t.inputs && t.inputs.length) {
      this.inputMap = /* @__PURE__ */ new Map();
      for (const n of t.inputs) {
        const s = this.contextManager.nameFromNamespace(n.name, n.namespace, "input");
        this.inputMap.set(s, n);
      }
    }
    if (t.events) {
      this.eventMap = /* @__PURE__ */ new Map();
      for (const n of t.events) {
        const s = this.contextManager.nameFromNamespace(n.name, n.namespace, "event");
        this.eventMap.set(s, n);
      }
    }
    if (t.signals) {
      this.signalMap = /* @__PURE__ */ new Map();
      for (const n of t.signals) {
        const s = this.contextManager.nameFromNamespace(n.name, n.namespace, "signal");
        this.signalMap.set(s, n);
      }
    }
    if (t.base) {
      this.baseMap = /* @__PURE__ */ new Map();
      for (const [n, s] of Object.entries(t.base)) {
        if (!n || !s) {
          this.logger.warn("name of path is missing", t);
          continue;
        }
        this.baseMap.set(n, s);
      }
    }
    if (t.paths) {
      this.pathMap = /* @__PURE__ */ new Map(), this.pathTypeMap = /* @__PURE__ */ new Map();
      for (const n of t.paths) {
        let s = n.name;
        if (!s) {
          this.logger.warn("name of path is missing", t);
          continue;
        }
        n.namespace && (s = this.contextManager.nameFromNamespace(n.name, n.namespace, "path"));
        const i = n.type ?? Ne(n.href);
        let r = this.pathTypeMap.get(i);
        r || (r = /* @__PURE__ */ new Map(), this.pathTypeMap.set(i, r)), r.set(s, n), this.pathMap.set(s, n);
      }
    }
    if (t.resources && t.resources.length)
      for (const n of t.resources)
        switch (n.type) {
          case "inline": {
            this.resourceInlineSet.add(n);
            break;
          }
          case "schema": {
            this.schemas || (this.schemas = /* @__PURE__ */ new Set()), this.schemas.add(n);
            break;
          }
          case "resourceDefinition":
          case "resourceData": {
            this.resourceLazySet || (this.resourceLazySet = /* @__PURE__ */ new Set()), this.resourceLazySet.add(n);
            break;
          }
          default:
            this.logger.warn("unknown type of scene resource", n);
        }
  }
};
dt.objectName = "NewebSceneDef";
let re = dt;
const ut = class ut {
  constructor(t, e, n) {
    this.loaded = !1, this.id = 0, this.components = /* @__PURE__ */ new Map(), this.entities = /* @__PURE__ */ new Map(), this.entityUidMap = /* @__PURE__ */ new Map(), this.inputs = /* @__PURE__ */ new Map(), this.events = /* @__PURE__ */ new Map(), this.resources = /* @__PURE__ */ new Map(), this.signals = /* @__PURE__ */ new Map(), this.connections = /* @__PURE__ */ new Map(), this.connectionInitialized = !1, this.id = t, this.sceneDef = e, this.name = e.name, this.eventConnectionFactory = n;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return ut.objectName;
  }
  get entityDefs() {
    return this.sceneDef.entities;
  }
  eventByAction(t) {
    return this.sceneDef.connectionByAction(t);
  }
  input(t) {
    return this.inputs.get(t);
  }
  event(t) {
    return this.events.get(t);
  }
  initializeConnection() {
    if (this.connectionInitialized) return;
    this.connectionInitialized = !0;
    const t = this.sceneDef.connectionMap;
    if (t)
      for (const e of t.values())
        this.eventConnectionFactory.buildFromScene(this, e);
    for (const e of this.entities.values())
      if (e.entityDef.connectionMap)
        for (const n of e.entityDef.connectionMap.values())
          this.eventConnectionFactory.buildFromEntity(this, e, n);
  }
};
ut.objectName = "NewebScene";
let L = ut;
const mt = class mt {
  constructor(t, e, n) {
    if (this.componentDefs = /* @__PURE__ */ new Map(), this.id = 0, this.id = t, this.contextManager = e, this.entityDef = n, this.logger = this.contextManager.getLogger(this), n.connections) {
      this.connectionMap = /* @__PURE__ */ new Map();
      for (const s of n.connections) {
        const i = e.nameFromNamespace(s.name, s.namespace, "connection");
        this.connectionMap.set(i, s);
      }
    }
    if (n.inputs && n.inputs.length) {
      this.inputMap = /* @__PURE__ */ new Map();
      for (const s of n.inputs) {
        const i = e.nameFromNamespace(s.name, s.namespace, "input");
        this.inputMap.set(i, s);
      }
    }
    if (n.signals && n.signals.length) {
      this.signalMap = /* @__PURE__ */ new Map();
      for (const s of n.signals) {
        const i = e.nameFromNamespace(s.name, s.namespace, "signal");
        this.signalMap.set(i, s);
      }
    }
    if (n.events && n.events.length) {
      this.eventMap = /* @__PURE__ */ new Map();
      for (const s of n.events) {
        const i = e.nameFromNamespace(s.name, s.namespace, "event");
        this.eventMap.set(i, s);
      }
    }
    n.connections && (this.connectionMap = new Map(
      Object.entries(n.connections)
    ));
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return mt.objectName;
  }
  inputByName(t) {
    return this.inputMap?.get(t);
  }
  eventByName(t) {
    return this.eventMap?.get(t);
  }
  signalByName(t) {
    return this.signalMap?.get(t);
  }
  resourceByName(t) {
    return this.resourceInlineMap?.get(t);
  }
};
mt.objectName = "NewebEntityDef";
let P = mt;
const gt = class gt {
  constructor(t, e) {
    this.componentDefs = /* @__PURE__ */ new Map(), this.components = /* @__PURE__ */ new Map(), this.componentGroups = /* @__PURE__ */ new Set(), this.connections = /* @__PURE__ */ new Map(), this.inputs = /* @__PURE__ */ new Map(), this.events = /* @__PURE__ */ new Map(), this.resources = /* @__PURE__ */ new Map(), this.signals = /* @__PURE__ */ new Map(), this.id = 0, this.id = t, this.entityDef = e;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return gt.objectName;
  }
  input(t) {
    return this.inputs.get(t);
  }
  event(t) {
    return this.events.get(t);
  }
};
gt.objectName = "NewebEntity";
let W = gt;
const pt = class pt {
  constructor(t, e) {
    this.id = 0, this.id = t, this.contextManager = e, this.logger = this.contextManager.getLogger(this), this.listener = this.onEvent.bind(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return pt.objectName;
  }
  setProvider(t) {
    this.eventProvider && this.eventProvider.removeEventListener("message", this.listener), this.listener = this.onEvent.bind(this), this.eventProvider = t, t.addEventListener("message", this.listener);
  }
  onEvent(t) {
    try {
      if (!t.isTrusted) return;
      this.communication.emitThreadMessage(t);
    } catch (e) {
      throw this.logger.warn("something went wrong on message from dispatcher", e), new Error(
        "[NewebWorkerConnection] Warning something went wrong on message from dispatcher"
      );
    }
  }
  dispatchEvent(t) {
    this.eventProvider && this.eventProvider.postMessage(t);
  }
};
pt.objectName = "NewebWorkerConnection";
let oe = pt;
const ft = class ft {
  constructor(t, e, n, s, i, r, o, a, c) {
    if (this.id = 0, this.type = "maintained", this._loaded = !1, this.id = t, this.contextManager = e, this.resourceFactory = n, this.sceneLoader = s, this.resourceLoader = i, this.libraryLoader = r, this._url = o, this.name = a, this.pathDef = c, this.type = Ne(o.href), this.type === "maintained" && c && c.asset && (this.type = "asset", this.assetType = c.asset.type, this.assetUrl = c.asset.url), c && c.type && this.type === "module")
      switch (c.type) {
        case "component":
          this.type = "component";
          break;
        case "resourceDefinition":
          this.type = "resourceDefinition";
          break;
      }
    this.logger = e.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return ft.objectName;
  }
  get loaded() {
    return this._loaded;
  }
  get href() {
    return this.resourceUrl?.href;
  }
  get resourceUrl() {
    return this._url;
  }
  async load() {
    if (this._loaded) return this._data;
    if (!this.resourceUrl) {
      this.logger.warn("tyring to load empty path");
      return;
    }
    switch (this.type) {
      case "scene":
        return await this.loadScene();
      case "resourceData":
        return await this.loadResource();
      case "library":
        return await this.loadLibrary();
      case "uiComponent":
        return await this.loadUiComponent();
      case "resourceDefinition":
        return await this.resourceDefinitionLoader();
      case "module":
        return await this.moduleLoader();
    }
  }
  async moduleLoader() {
    try {
      return this._data = await import(
        /* @vite-ignore */
        this._url.href
      ), this._loaded = !0, this._data;
    } catch (t) {
      this.logger.warn("loading module failed", this.name, t);
    }
  }
  async loadUiComponent() {
    try {
      this._data = await import(
        /* @vite-ignore */
        this._url.href
      );
      const t = this._data.default;
      return this._loaded = !0, this._data;
    } catch (t) {
      this.logger.warn("loading uiComponent failed", this.name, t);
    }
  }
  async loadLibrary() {
    try {
      const t = await this.libraryLoader.loadResourceFromUrl(this._url);
      return t && (this._data = t, this._loaded = !0), this._data;
    } catch (t) {
      this.logger.warn("loading library failed", this.name, t);
    }
  }
  async resourceDefinitionLoader() {
    try {
      return this._data = await this.resourceLoader.loadResourceFromUrl(this._url), this._loaded = !0, this._data;
    } catch (t) {
      this.logger.warn("loading resourceDefinition failed", this.name, t);
    }
  }
  async loadResource() {
    if (this._loaded) return this._data;
    if (!this.resourceUrl) {
      this.logger.warn("trying to load empty path");
      return;
    }
    try {
      const t = await fetch(this.href);
      return t.ok ? (this._data = await t.json(), this._loaded = !0, this._data) : (this.logger.warn("loading resource failed", t), t);
    } catch (t) {
      this.logger.warn("loading resource failed", t);
    }
  }
  async loadScene() {
    try {
      return this._data = await this.sceneLoader.loadSceneFromUrl(this._url), this._loaded = !0, this._data;
    } catch (t) {
      this.logger.warn("loading Scene module failed", t);
    }
  }
};
ft.objectName = "NewebPath";
let z = ft;
const yt = class yt {
  constructor(t, e, n, s) {
    this.pathMap = /* @__PURE__ */ new Map(), this.pathUrlMap = /* @__PURE__ */ new Map(), this.sceneMap = /* @__PURE__ */ new Map(), this.components = /* @__PURE__ */ new Map(), this.inputs = /* @__PURE__ */ new Map(), this.events = /* @__PURE__ */ new Map(), this.signals = /* @__PURE__ */ new Map(), this.resources = /* @__PURE__ */ new Map(), this.connections = /* @__PURE__ */ new Map(), this.id = 0, this.id = t, this.contextManager = e, this.scene = n, this.entity = s, this.logger = e.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return yt.objectName;
  }
  get entites() {
    return this.scene.entities;
  }
  get hostUrl() {
    return this.contextManager.hostUrl;
  }
  get wsUrl() {
    return this.contextManager.hostWsUrl;
  }
  get mainScene() {
    return this._mainScene;
  }
  set mainScene(t) {
    this._mainScene ? this.logger.warn("Main scene is already set.") : this._mainScene = t;
  }
  input(t) {
    return this.inputs.get(t);
  }
  event(t) {
    return this.events.get(t);
  }
  resource(t) {
    return this.resources.get(t);
  }
};
yt.objectName = "NewebApp";
let ae = yt;
const E = class E {
  constructor(t, e, n, s, i) {
    this.id = 0, this.methodFromBuilder = (r) => {
      if (typeof r != "string") {
        const o = this.contextManager.nameFromNamespace(r.component, r.namespace, "method");
        let a;
        return o.endsWith("::default") ? a = `${o}@${this.contextManager.newebNameParser(r.method)}` : a = `${o}::default@${this.contextManager.newebNameParser(r.method)}`, a;
      }
      return r;
    }, this.builder = {
      build: (r) => new E(
        this.contextManager.createId(this),
        this.contextManager,
        this.rpcFactory,
        r,
        this.config
      ),
      call: async (r, o) => {
        const a = this.methodFromBuilder(r), c = this.rpcFactory.getMethod(a, o);
        if (c)
          return c.isAsync ? await c.call(o) : c.call(o);
        this.logger.warn("RPC method not found", this.method, o);
      }
    }, this.id = t, this.contextManager = e, this.rpcFactory = n, this.config = i, this.method = this.methodFromBuilder(s), this.logger = this.contextManager.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return E.objectName;
  }
  async call(t) {
    const e = this.rpcFactory.getMethod(this.method, t ?? this.config);
    if (e) {
      if (e.connection === "remote") {
        const n = await e.call(t);
        return n && n.action === "result" && (n.errors && this.logger.error("RPC call failed", this.method, t, n.errors), n.data) ? n.data : n;
      }
      return e.isAsync ? await e.call(t) : e.call(t);
    } else
      this.logger.warn("RPC method not found", this.method, t);
  }
  callSync(t) {
    const e = this.rpcFactory.getMethod(this.method, t ?? this.config);
    if (e) {
      if (e.isAsync) {
        this.logger.warn("RPC method is async", this.method, t);
        return;
      }
      return e.callSync(t);
    } else
      this.logger.warn("RPC method not found", this.method, t);
  }
};
E.objectName = "NewebRrpc";
let ce = E;
const wt = class wt {
  constructor(t, e, n, s, i) {
    this.resources = /* @__PURE__ */ new Map(), this.id = 0, this.id = t, this.contextManager = e, this.resourceDefFactory = n, this.config = i, this.observable = s, this.logger = this.contextManager.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return wt.objectName;
  }
  add(t) {
    return t.id ? this.resources.set(t.id, t) : this.mainResource = t, t;
  }
  update(t) {
    this.observable.emit(t);
  }
};
wt.objectName = "NewebResource";
let H = wt;
const bt = class bt {
  constructor(t, e, n, s, i, r, o) {
    this.framework = "default", this.id = 0, this.id = t, this.selector = o, this.componentFactory = n, this.uiComponentFactory = s, this.scene = i, this.entity = r, this.logger = e.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return bt.objectName;
  }
  get serialized() {
    return {
      name: this.selector,
      selector: this.selector
    };
  }
  addChild(t, e, n) {
    const s = this.componentFactory.getDictionary("ui").get(t);
    if (!s) {
      this.logger.debug(`component ${t} is not registered`);
      return;
    }
    if (this.childSelectors || (this.childSelectors = /* @__PURE__ */ new Map()), this.childSelectors.has(t)) {
      this.logger.debug(`Child component ${t} is already added`);
      return;
    }
    let i;
    e && (i = { uid: e, ref: void 0 }, this.childrenRefsUidMap || (this.childrenRefsUidMap = /* @__PURE__ */ new Map()), this.childrenRefsUidMap.set(e, i)), this.childSelectors.set(t, s), this.addChildrenRef(i), n && this.render(this._ref);
  }
  addChildren(t, e) {
    for (const n of t)
      this.addChild(n.component, n.uid);
    e && this.render(this._ref);
  }
  addChildrenRefs(t, e) {
    this.childrenRefs || (this.childrenRefs = [], this.childrenRefsHelper = []);
    for (const n of t)
      this.addChildrenRef(n);
    e && this.render(this._ref);
  }
  addChildrenRef(t, e) {
    this.childrenRefs || (this.childrenRefs = [], this.childrenRefsHelper = [], t.uid && (this.childrenRefsUidMap || (this.childrenRefsUidMap = /* @__PURE__ */ new Map()), this.childrenRefsUidMap.set(t.uid, t))), this.childrenRefs.push(t), e && this.render(this._ref);
  }
  async render(t) {
    let e;
    if (this.framework === "custom") {
      if (!this.uiComponentFactory.uiComponentManagerCustom) {
        this.logger.debug("UI component manager for custom is Missing");
        return;
      }
      e = this.uiComponentFactory.uiComponentManagerCustom.get(this.frameworkName);
    } else
      e = this.uiComponentFactory.uiComponentManager.get(this.framework);
    if (!e) {
      this.logger.debug(`UI component manager for ${this.framework} ${this.frameworkName} is Missing`);
      return;
    }
    let n = this.lastProps;
    return this.childrenRefs ? this.childrenRefs.length != this.childrenRefsHelper.length ? (this._ref = e.create({
      component: this,
      current: this._ref,
      props: n,
      rerender: !0,
      children: this.childrenRefsHelper,
      uiChildren: this.childrenRefs,
      createChildren: {
        type: "onlyUndefined"
      }
    }), this._ref) : (this._ref = e.render(t, n), this._ref) : (this._ref = e.render(t, n), this._ref);
  }
  async build(t) {
    try {
      if (!this.uiComponentFactory.uiComponentManager) {
        this.logger.debug("UI component manager is Missing");
        return;
      }
      let e;
      if (this.framework === "custom") {
        if (!this.uiComponentFactory.uiComponentManagerCustom) {
          this.logger.debug("UI component manager for custom is Missing");
          return;
        }
        e = this.uiComponentFactory.uiComponentManagerCustom.get(this.frameworkName);
      } else
        e = this.uiComponentFactory.uiComponentManager.get(this.framework);
      if (!e) {
        this.logger.debug(`UI component manager for ${this.framework} ${this.frameworkName} is Missing`);
        return;
      }
      const n = t.props || this.lastProps || {};
      t.overwriteContext && (n.context = this), t.rerender && (this.lastProps = n, this._ref = await this.render(this._ref));
    } catch (e) {
      this.logger.error("Error building UI component", e);
      return;
    }
  }
  async destroy() {
    if (!this._ref) return !0;
    try {
      if (!this.uiComponentFactory.uiComponentManager)
        return this.logger.debug("UI component manager is Missing"), !1;
      let t;
      if (this.framework === "custom") {
        if (!this.uiComponentFactory.uiComponentManagerCustom)
          return this.logger.debug("UI component manager is Missing"), !1;
        t = this.uiComponentFactory.uiComponentManagerCustom.get(this.frameworkName);
      } else
        t = this.uiComponentFactory.uiComponentManager.get(this.framework);
      if (!t)
        return this.logger.debug(`UI component manager for ${this.framework} ${this.frameworkName} is Missing`), !1;
      if (this.childrenRefs)
        for (const n of this.childrenRefs) {
          const s = t.onUnmount(this, n);
          s && await s;
        }
      const e = t.onUnmount(this, this._ref);
      e && await e;
    } catch (t) {
      return this.logger.error("destroying UI component failed", t), !1;
    }
  }
  ref() {
    return this._ref ? this._ref.ref : void 0;
  }
};
bt.objectName = "NewebUiComponentBuilder";
let he = bt;
const Mt = class Mt {
  constructor(t, e, n) {
    this.singleThreaded = !1, this.maxEntitySize = 1e5, this.id = 0, this.id = t, this.contextManager = e, this.options = n, this.engineId = this.contextManager.engineId, this.config = n?.sceneConfig, this.config && this.updateConfig(this.config);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Mt.objectName;
  }
  get mainScene() {
    return this._mainScene;
  }
  set mainScene(t) {
    if (this._mainScene) return;
    this._mainScene = t;
    const e = t.sceneDef.config;
    e && this.updateConfig(e);
  }
  updateConfig(t) {
    if (this.isHost = t.isHost, this.mode = t.mode, this.singleThreaded = !!t.singleThread, t.logger && (this.contextManager.loggerOptions = t.logger), this.isHost)
      this.hostConfig = t.hostConfig;
    else if (t.clientConfig) {
      const e = t.clientConfig;
      this.engineId = e.engineId ?? this.contextManager.engineId, this.hostUrl = e.host?.url, this.hostWsUrl = e.host?.wsUrl, e.uuid && (this.engineId = e.uuid);
    }
    t.fileExtensions && (this.contextManager.fileExtensions = t.fileExtensions), t.maxEntitySize && (this.maxEntitySize = t.maxEntitySize), t.thread?.options?.credentials && (this.credentials = t.thread.options.credentials), this.communication && this.communication.updateConfig(this);
  }
};
Mt.objectName = "NewebConfig";
let le = Mt;
const Ft = class Ft {
  constructor(t, e, n, s, i, r) {
    this.id = 0, this.stream = "sync", this.id = t, this.contextManager = e, this.name = n, this.logger = this.contextManager.getLogger(this), this.o1 = s, this.o2 = i, this.stream = r || "sync", this.init();
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Ft.objectName;
  }
  init() {
    const t = this.o1, e = this.o2;
    switch (this.stream) {
      case "read": {
        this.bridgeA = (n) => t.emit(n), e.addListener(this.bridgeA);
        break;
      }
      case "write": {
        this.bridgeB = (n) => e.emit(n), t.addListener(this.bridgeB);
        break;
      }
      case "sync": {
        let n;
        this.bridgeA = (s) => {
          n !== s && (n = s, e.emit(s));
        }, this.bridgeB = (s) => {
          n !== s && (n = s, t.emit(s));
        }, t.addListener(this.bridgeA), e.addListener(this.bridgeB);
        break;
      }
      default:
        this.logger.warn("unknwon stream type", this.stream);
    }
  }
  destroy() {
    switch (this.stream) {
      case "read":
        this.o2.removeListener(this.o1.emit);
        break;
      case "write":
        this.o1.removeListener(this.o2.emit);
        break;
      case "sync": {
        if (!this.bridgeA || !this.bridgeB) {
          this.logger.warn("Bridge not found");
          return;
        }
        this.o1.removeListener(this.bridgeA), this.o2.removeListener(this.bridgeB);
        break;
      }
      default:
        this.logger.warn("unknwon stream type", this.stream);
    }
    this.bridgeA = void 0, this.bridgeB = void 0;
  }
};
Ft.objectName = "NewebEventConnection";
let B = Ft;
const Ct = class Ct {
  constructor(t, e, n) {
    this.header = {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
        "Access-Control-Allow-Methods": "*"
      }
    }, this.sendResponse = async (s, i) => this.httpInterceptor ? this.httpInterceptor(s, i) : i, this.requestHandler = async (s) => {
      try {
        switch (s.method) {
          case "OPTIONS":
            return this.httpInterceptor ? this.httpInterceptor(s, new Response(null, this.header)) : new Response(null, this.header);
          case "POST": {
            const i = await s.json();
            if (!this.communication.clients.has(i.from))
              return this.sendResponse(s, new Response(null, { status: 405 }));
            const r = this.communication.emit(i);
            let o = this.responseFromResult(r);
            return o ? this.sendResponse(s, o) : (await r.onComplete(), o = this.responseFromResult(r), o ? this.sendResponse(s, o) : this.sendResponse(s, new Response(null, { status: 500 })));
          }
          case "GET": {
            const r = new URL(s.url).searchParams;
            if (!r)
              return this.sendResponse(s, new Response(null, { status: 405 }));
            let o = {
              engineId: r.get("engineId")
            };
            if (!o || !o.engineId)
              return this.sendResponse(s, new Response(null, { status: 405 }));
            if (!this.communication.clientGuard(o))
              return this.logger.warn("[guard-block]", s), this.sendResponse(s, new Response(null, { status: 405 }));
            this.communication.clients.set(o.engineId, Date.now());
            let c = { ...this.rpcFactory.remoteMethods };
            return c[this.communication.engineId] = this.rpcFactory.hostMethods, this.sendResponse(s, new Response(JSON.stringify({
              engineId: this.communication.engineId,
              methods: c
            }), this.header));
          }
          default:
            return this.sendResponse(s, new Response(null, { status: 405 }));
        }
      } catch (i) {
        return this.logger.warn("❌  failed to load", s.url, i), this.sendResponse(s, new Response("File Not Found", { status: 404 }));
      }
    }, this.id = 0, this.isConnected = !1, this.initilizing = !1, this.id = t, this.contextManager = e, this.rpcFactory = n, this.name = this.contextManager.threadName, this.rpcFactory = n, this.logger = this.contextManager.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Ct.objectName;
  }
  get httpInterceptor() {
    return this.communication.httpInterceptor;
  }
  init() {
    if (!this.initilizing) {
      this.initilizing = !0;
      try {
        this.connectToHost(), this.isConnected = !0;
      } catch (t) {
        this.logger.error("Failed to initialize Http Connection", t), this.initilizing = !1, this.isConnected = !1;
      }
    }
  }
  async sendEvent(t) {
    const e = this.createRequest(t.command);
    return fetch(e).then(async (n) => (n.ok || this.logger.warn("Failed to send event to host", t), await n.json())).catch((n) => {
      this.logger.error("Error sending event to host", n);
    });
  }
  createRequest(t) {
    return new Request(this.communication.hostUrl, {
      method: "POST",
      body: JSON.stringify({
        from: this.communication.engineId,
        to: this.hostId,
        command: { ...t }
      })
    });
  }
  responseFromResult(t) {
    if (t.state === "completed")
      return new Response(JSON.stringify(t.data), this.header);
    if (t.state === "failed")
      return new Response(JSON.stringify(t.errors), this.header);
  }
  async connectToHost() {
    const t = this.communication.hostUrl;
    if (t) {
      this.initilizing = !1;
      try {
        if (!this.hostId) {
          const e = new URLSearchParams({
            engineId: this.communication.engineId
          }), n = await fetch(`${t}?${e.toString()}`);
          if (n.ok) {
            const s = await n.json();
            this.hostId = s.engineId, this.communication.hostId = s.engineId, this.rpcFactory.remoteMethods = { ...this.rpcFactory.remoteMethods, ...s.methods }, this.rpcFactory.methodsFromHost = s.methods, this.logger.debug("Fetched host ID", this.hostId);
          } else {
            this.logger.warn("Failed to fetch host ID", n);
            return;
          }
        }
      } catch (e) {
        this.logger.error("Failed to fetch host methods", e);
      }
    }
  }
};
Ct.objectName = "NewebHttpConnection";
let de = Ct;
const vt = class vt {
  constructor(t, e, n) {
    this.isConnected = !1, this.clients = /* @__PURE__ */ new Map(), this.id = 0, this.websocketInterceptors = /* @__PURE__ */ new Map(), this.onHostMessage = (s) => (this.logger.debug("WebSocket message received", s), this.communication.emit(JSON.parse(s.data))), this.clientMap = /* @__PURE__ */ new Map(), this.hostConnection = null, this.initilizing = !1, this.id = t, this.contextManager = e, this.name = this.contextManager.threadName, this.rpcFactory = n, this.logger = this.contextManager.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return vt.objectName;
  }
  onopen(t, e) {
    this.logger.debug("WebSocket connected", t);
    const n = this.websocketInterceptors.get("connect");
    if (n)
      for (const s of n)
        e = s(t, e);
    if (!this.clientMap.has(t))
      this.logger.warn(`WebSocket already exists for engineId: ${this.clientMap.get(t)}`);
    else {
      let s = { ...this.rpcFactory.remoteMethods };
      s[this.communication.engineId] = this.rpcFactory.hostMethods, t.send(JSON.stringify({
        engineId: this.communication.engineId,
        methods: s
      }));
    }
  }
  onclose(t, e) {
    this.logger.debug("WebSocket disconnected", t, e);
    const n = this.websocketInterceptors.get("disconnect");
    if (n)
      for (const i of n)
        e = i(t, e);
    const s = this.clientMap.get(t);
    s && (this.clients.delete(s), this.clientMap.delete(t), this.communication.clients.delete(s), this.logger.debug("WebSocket clients", this.clients.keys()));
  }
  onmessage(t, e) {
    if (!t) return;
    const n = this.websocketInterceptors.get("message");
    if (n)
      for (const s of n)
        e = s(t, e);
    this.communication.emit(JSON.parse(e.data));
  }
  addInterceptor(t, e) {
    let n = this.websocketInterceptors.get(t);
    n || (n = /* @__PURE__ */ new Set(), this.websocketInterceptors.set(t, n)), n.add(e);
  }
  addWebSocket(t, e) {
    let n = this.clients.get(e);
    n && n.close(), this.clients.set(e, t), this.clientMap.set(t, e), this.communication.clients.set(e, Date.now()), this.logger.debug("WebSocket clients", this.clients.keys()), t.onopen = this.onopen.bind(this, t), t.onclose = this.onclose.bind(this, t), t.onmessage = this.onmessage.bind(this, t);
  }
  init() {
    if (!(this.hostConnection || this.initilizing)) {
      this.initilizing = !0;
      try {
        const t = new URLSearchParams({
          engineId: this.communication.engineId
        }), e = this.communication.hostWsUrl, n = new WebSocket(`${e}?${t.toString()}`);
        n.onopen = () => {
          this.isConnected = !0, this.hostConnection = n;
        }, n.onmessage = (s) => {
          const i = JSON.parse(s.data);
          this.communication.hostId = i.engineId, this.rpcFactory.remoteMethods = { ...this.rpcFactory.remoteMethods, ...i.methods }, this.rpcFactory.methodsFromHost = i.methods, n.onmessage = this.onHostMessage.bind(this);
        }, n.onclose = (s) => {
          this.isConnected = !1, this.logger.debug("WebSocket disconnected", s), this.hostConnection?.close(), this.hostConnection = null;
        }, n.onerror = (s) => {
          this.isConnected = !1, this.logger.error(`WebSocket error: ${s}`);
        };
      } catch (t) {
        this.logger.error("Failed to initialize WebSocket", t), this.initilizing = !1, this.hostConnection = null, this.isConnected = !1;
      }
    }
  }
  sendEventToClient(t, e) {
    const n = this.clients.get(e);
    n && n.send(JSON.stringify(t));
  }
  sendEventToHost(t) {
    return this.hostConnection?.send(JSON.stringify(t));
  }
  close() {
    this.hostConnection?.close(), this.hostConnection = null, this.isConnected = !1;
  }
};
vt.objectName = "NewebWebsocketConnection";
let ue = vt;
const kt = class kt {
  constructor(t, e, n, s, i) {
    this.isClient = !1, this.isHost = !1, this.guardActive = !1, this.clients = /* @__PURE__ */ new Map(), this.requests = /* @__PURE__ */ new Map(), this.id = 0, this.id = t, this.contextManager = e, this.communication = n, this.engineId = n.engineId, this.websocketConnection = s, this.httpConnection = i, this.logger = this.contextManager.getLogger(this), this.httpEmitter = this.httpConnection.requestHandler.bind(this.httpConnection);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return kt.objectName;
  }
  set mode(t) {
    t === "host" ? (this.isHost = !0, this.isClient = !1) : (this.isHost = !1, this.isClient = !0, this.connectToHost());
  }
  get isConnected() {
    return this.websocketConnection.isConnected || this.httpConnection.isConnected;
  }
  router(t) {
    return this.isHost ? this.onHostMessage(t) : this.isClient ? this.onClientMessage(t) : !1;
  }
  configureGuard(t) {
    this.logger.debug("Connecting as host");
    const e = t.hostConfig?.guards;
    if (e) {
      this.hostGuards || (this.hostGuards = /* @__PURE__ */ new Map());
      for (const n of e)
        this.hostGuards.set(n.engineId, n);
    }
  }
  addWebSocket(t, e) {
    this.clients.set(e, Date.now()), this.websocketConnection.addWebSocket(t, e);
  }
  clientGuard(t) {
    return this.guardActive && this.hostGuards ? this.checkClient(t) : !0;
  }
  checkClient(t) {
    return t.engineId ? this.hostGuards.has(t.engineId) : (this.logger.warn("RPC connection failed: missing client engine ID", t), !1);
  }
  connectToHost() {
    this.logger.debug("Connecting as client"), this.hostWsUrl ? this.websocketConnection.init() : this.hostUrl && this.httpConnection.init();
  }
  onHostMessage(t) {
    const e = t.to;
    if (!this.isHost || !this.clients.has(e))
      return !1;
    if (this.websocketConnection.clients.has(e))
      return this.websocketConnection.sendEventToClient(t, e), !0;
    const n = t.sync;
    if (n) {
      const s = this.communication.results.get(n);
      return s && (this.communication.results.delete(n), s.data = s.data ?? t, s.stage = "completed"), !0;
    }
    return !1;
  }
  onClientMessage(t) {
    if (t.to !== this.hostId) return !1;
    if (this.logger.debug("Routing message to host", t), this.hostWsUrl)
      return this.websocketConnection.sendEventToHost(t), !0;
    if (this.hostUrl) {
      const e = this.communication.results.get(t.sync);
      return e ? (this.httpConnection.sendEvent(t).then((n) => {
        if (t.from !== this.engineId) return this.communication.emit(t);
        if (this.communication.results.delete(n.sync), n.command.action !== "result")
          return this.logger.warn("Received unexpected response from host", n), !1;
        const s = n.command;
        return e.data = e.data ?? s.data, e.errors = e.errors ?? s.errors, e.stage = "completed", !0;
      }).catch((n) => {
        this.logger.error("Error sending event to host", n);
      }), !0) : !1;
    }
    return !1;
  }
};
kt.objectName = "NewebServerClientCommunication";
let me = kt;
const It = class It {
  constructor(t, e, n, s, i, r, o, a, c, p, f, C, F, b) {
    this.areas = /* @__PURE__ */ new Map(), this.defaultAreas = /* @__PURE__ */ new Map(), this.debug = () => {
      debugger;
    }, this.toolsTabsMap = /* @__PURE__ */ new Map(), this.toolsIdMap = /* @__PURE__ */ new Map(), this.toolsTypeMap = /* @__PURE__ */ new Map(), this.tools = /* @__PURE__ */ new Map(), this.toolsList = [], this.id = 0, this._focusedItem = null, this.id = t, this.contextManager = e, this.observableFactory = n, this.toolFactory = s, this.pathFactory = r, this.libraryFactory = i, this.eventDispatcherFactory = o, this.componentFactory = f, this.sceneFactory = a, this.resourceFactory = c, this.uiComponentFactory = C, this.rpcFactory = p, this.app = this.contextManager.app, this.scene = F, this.component = b, this._logger = this.contextManager.getLogger(this), this.toolContextUpdate = this.observableFactory.build("toolContext", {
      event: "init",
      context: this
    }, "unknown"), this.createDefaultAreas();
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return It.objectName;
  }
  get config() {
    return this.contextManager.config;
  }
  get hostMethods() {
    return this.rpcFactory.hostMethods;
  }
  get localMethods() {
    return this.rpcFactory.localMethodMap;
  }
  get remoteMethods() {
    return this.rpcFactory.remoteMethods;
  }
  get appResources() {
    return this.app.resources;
  }
  get threadResources() {
    return this.app.scene.resources;
  }
  get communication() {
    return this.contextManager.communication;
  }
  get uiComponentManager() {
    return this.uiComponentFactory.uiComponentManager;
  }
  get uiComponentManagerCustom() {
    return this.uiComponentFactory.uiComponentManagerCustom;
  }
  get componentDictionaryByType() {
    return this.componentFactory.componentDictionaryByType;
  }
  get logger() {
    return this._logger;
  }
  get focusedItem() {
    return this._focusedItem;
  }
  get engineId() {
    return this.communication.engineId;
  }
  set focusedItem(t) {
    this._logger.log("Focused item changed:", t), this.toolContextUpdate.emit({
      event: "focusUpdate",
      context: this,
      params: t
    }), this._focusedItem = t;
  }
  debugger(t) {
    if (t) {
      const { scene: e, thread: n, host: s } = t;
      let i = !0;
      if (e && this.scene.name !== e && (i = !1), n && this.communication.threadName !== n && (i = !1), s && (s === "host" && !this.communication.serverClientCommunication.isHost && (i = !1), s === "client" && this.communication.serverClientCommunication.isHost && (i = !1)), i)
        return { debug: this.debug };
    }
    return { debug: this.debug };
  }
  getMethod(t) {
    return this.toolFactory.rpcMethods.get(t);
  }
  async call(t, e) {
    return this.rpc || (this.rpc = this.rpcFactory.build(t)), await this.rpc.builder.call(t, e);
  }
  async callMethod(t, e, n) {
    if (this.communication.engineId === e) {
      const s = this.rpcFactory.localMethodMap.get(`${e}##${t.selector}`);
      if (s)
        return this.call({ method: t.name, component: s.component }, n);
    } else {
      const s = this.rpcFactory.remoteMethods[`${e}`];
      if (s) {
        const i = s[`${t.selector}`];
        if (i)
          return this.call({ method: t.name, component: i.component }, n);
      }
    }
  }
  setActiveTab(t, e) {
    const n = this.areas.get(e), s = n?.tabs.find((r) => r.id === t);
    if (this._logger.log(`setActiveTab: area ${n.name} tab ${s.name} current Tool: ${n.activeTool?.name}`, n), s.tool.id === n.activeTab?.tool.id) return;
    const i = this.toolsIdMap.get(s.tool.id);
    if (!i) {
      this._logger.warn(`Tool not found for tab: ${s.id}`);
      return;
    }
    return this.updateAreaTool(n, i, {
      visible: {
        area: n
      }
    });
  }
  addTool(t) {
    this._logger.log(`Adding tool: ${t.name}`, t), this.componentFactory.registerUiComponent({
      name: t.name,
      namespace: t.namespace
    }, t.component);
    const e = Date.now(), n = {
      id: e,
      tool: {
        id: t.id,
        ref: null
      },
      label: t.name,
      name: t.name,
      areas: t.areas ?? ["general"],
      icon: t.icon,
      key: `${t.name}-${e}`,
      description: t.description,
      namespace: t.namespace
    }, s = t.areas ?? ["general"];
    let i = /* @__PURE__ */ new Set(), r;
    for (const o of s)
      for (const a of this.areas.values())
        if (o === a.type) {
          let c = this.toolsTypeMap.get(o);
          c || (c = /* @__PURE__ */ new Set(), this.toolsTypeMap.set(a.type, c)), c.add(t), i.add(a.type), a.tabs.length === 0 && !r && (r = a);
        }
    this.toolsTabsMap.set(n.id, n), this.toolsIdMap.set(t.id, t), this.toolsList.push(t), this.toolContextUpdate.emit({
      event: "toolUpdate",
      context: this,
      params: {
        changedAreas: Array.from(i)
      }
    }), r && this.addToolInArea(r.key, t.id, `${t.icon} ${t.name}`);
  }
  addToolInArea(t, e, n) {
    const s = this.toolsIdMap.get(e);
    if (!s) {
      this._logger.warn(`Tool not found: ${e}`);
      return;
    }
    const i = this.areas.get(t);
    if (!i) {
      this._logger.warn(`Area not found: ${t}`);
      return;
    }
    this._logger.log(`Adding tool in area: ${i.name} tool: ${s.name}`, i, s);
    const r = i.tabs.find((c) => c.tool.id === s.id);
    if (r) {
      this.setActiveTab(r.id, i.key);
      return;
    }
    i.activeTab && i.activeTool && (i.activeTab.tool.ref = i.activeTool.component({ ...i.activeToolProps, visible: !1 }));
    const o = Date.now(), a = {
      id: o,
      tool: {
        id: s.id,
        ref: s.component({
          visible: {
            area: i
          }
        })
      },
      label: n,
      key: `${i.key}-${o}`,
      name: s.name,
      areas: s.areas,
      area: i,
      icon: s.icon,
      namespace: s.namespace,
      description: s.description
    };
    this.toolsTabsMap.set(a.id, a), i.activeToolProps = {
      visible: {
        area: i
      }
    }, i.activeTab = a, i.tabs = [...i.tabs, a], i.activeTool = s, this.toolContextUpdate.emit({
      event: "areaUpdate",
      context: this,
      params: {
        area: i
      }
    });
  }
  unsetArea(t) {
    t.activeTab.tool.ref = null, t.activeToolProps = null, t.activeTab = null, this.toolContextUpdate.emit({
      event: "areaUpdate",
      context: this,
      params: {
        area: t
      }
    });
  }
  updateAreaTool(t, e, n) {
    if (!t) return;
    const s = t.activeTool, i = t.activeTab;
    if (!e)
      return s && i?.tool && (i.tool.ref = s.component({ ...t.activeToolProps, visible: !1 })), this._logger.log(`unset area: ${t.name}`, t), this.unsetArea(t);
    let r = this.toolsTabsMap.get(e?.id);
    if (s) {
      if (s.id === e.id)
        return t.activeTab.tool.ref = e.component(n), t.activeToolProps = n, t.activeTab = r, this._logger.log(`update current tool area: ${t.name} tool: ${e.name}`, t, e), this.toolContextUpdate.emit({
          event: "areaUpdate",
          context: this,
          params: {
            area: t
          }
        });
      i?.tool && (this._logger.log(`visible of old tool in area: ${t.name} tool: ${s.name}`, t, s), i.tool.ref = s.component({ ...t.activeToolProps, visible: !1 }));
    }
    if (!r && (r = t.tabs.find((o) => o.tool.id === e.id), !r)) {
      this._logger.warn(`Tool tab not found for tool: ${e.id}`);
      return;
    }
    t.activeToolProps = n ?? {
      visible: {
        area: t
      }
    }, t.activeTool = e, r.tool && (n ? r.tool.ref = e.component(n) : r.tool.ref = e.component({
      visible: {
        area: t
      }
    })), t.activeTab = r, this._logger.log(`new tool in area: ${t.name} tool: ${e.name}`, t, e), this.toolContextUpdate.emit({
      event: "areaUpdate",
      context: this,
      params: {
        area: t
      }
    });
  }
  updateActiveTool(t, e) {
    if (t) {
      if (typeof e == "number") {
        const n = this.toolsTabsMap.get(e);
        return n ? this.setActiveTab(n.id, t.key) : void 0;
      }
      t.activeTab = null, t.activeToolProps = null, t.activeTab = null, this.toolContextUpdate.emit({
        event: "areaUpdate",
        context: this,
        params: {
          area: t
        }
      });
    }
  }
  moveTab(t, e) {
    const n = this.areas.get(t.key), s = this.areas.get(e.key), i = n?.activeTool;
    if (!i || !s) {
      this._logger.warn("Tool or target area not found");
      return;
    }
    n.activeTool = null, s.activeTool = i, this.toolContextUpdate.emit({
      event: "areaUpdate",
      context: this,
      params: {
        area: s
      }
    });
  }
  createDefaultAreas() {
    let t = Date.now();
    const e = {
      id: t,
      name: "General",
      key: `general-${t}`,
      type: "general",
      activeTool: null,
      activeToolProps: null,
      activeTab: null,
      tabs: []
    };
    t++;
    const n = {
      id: t,
      name: "Stage",
      key: `main-${t}`,
      type: "main",
      activeTool: null,
      activeToolProps: null,
      activeTab: null,
      tabs: []
    };
    t++;
    const s = {
      id: t,
      name: "Stage Detail",
      key: `mainDetail-${t}`,
      type: "mainDetail",
      activeTool: null,
      activeToolProps: null,
      activeTab: null,
      tabs: []
    };
    t++;
    const i = {
      id: t,
      name: "Detail for Selected Item",
      key: `select-${t}`,
      type: "select",
      activeTool: null,
      activeToolProps: null,
      activeTab: null,
      tabs: []
    };
    this.areas.set(e.key, e), this.areas.set(n.key, n), this.areas.set(s.key, s), this.areas.set(i.key, i), this.defaultAreas.set(e.type, e), this.defaultAreas.set(n.type, n), this.defaultAreas.set(s.type, s), this.defaultAreas.set(i.type, i), this.defaultAreasHelper = {
      general: e,
      main: n,
      mainDetail: s,
      select: i
    };
  }
};
It.objectName = "NewebTool";
let ge = It;
const R = class R {
  constructor(t, e, n, s, i) {
    this.components = /* @__PURE__ */ new Set(), this.id = 0, this.listeners = /* @__PURE__ */ new Set(), this.destroyListeners = /* @__PURE__ */ new Set(), this.id = t, this.name = e, this.logger = n, this.data = s, this.type = i, typeof s == "object" && (this.needSpecChecker = !0);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return R.objectName;
  }
  addListener(t) {
    this.listeners.add(t);
  }
  removeListener(t) {
    this.listeners.delete(t);
  }
  emit(t) {
    if (this.listeners.size) {
      if (R.specChecker && this.needSpecChecker && !R.specChecker(t, this.spec)) {
        this.logger.warn("spec check failed", t);
        return;
      }
      for (const e of this.listeners)
        try {
          e(t);
        } catch (n) {
          this.logger.warn(
            "error while emit, listener is not working",
            n,
            t,
            e
          ), this.listeners.delete(e);
        }
    }
  }
  onDestroy(t) {
    this.destroyListeners.add(t);
  }
  destroy() {
    if (this.destroyListeners.size) {
      for (const t of this.destroyListeners)
        try {
          t(this);
        } catch (e) {
          this.logger.warn(
            "error while emit, listener is not working",
            e,
            this.data,
            t
          );
        }
      this.listeners.clear(), this.destroyListeners.clear();
    }
  }
};
R.objectName = "Observable";
let pe = R;
const Nt = class Nt {
  constructor(t, e, n, s) {
    this.id = 0, this.componentsById = /* @__PURE__ */ new Map(), this.id = t, this.name = s, this.selector = n, this.logger = e.getLogger(this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Nt.objectName;
  }
  get serialized() {
    return {
      name: this.name,
      selector: this.selector
    };
  }
  get isMain() {
    return !!this.mainComponent;
  }
  async build(t) {
    if (!this.checkBuild(this, t) || !this.onBuild) return;
    if (t.local && !this.connection) {
      this.logger.debug("No connection available for local build");
      return;
    }
    const e = await this.onBuild(this, t);
    if (e)
      return e.uid && this.componentUidMap.set(e.uid, e), this.componentsById.set(e.id, e), e.ref;
  }
  async destroy(t) {
    let e;
    try {
      const { uid: n } = t;
      return n && (e = this.componentUidMap.get(n)), e && e.onDestroy && await e.onDestroy(), !0;
    } catch (n) {
      return this.logger.error("Error destroying component:", e, n), !1;
    }
  }
  ref(t) {
    if (!t) return this.componentConstructor;
    const { uid: e, group: n } = t;
    if (e)
      return this.componentUidMap.get(e);
    if (n)
      return this.componentDictionary.get(n);
  }
};
Nt.objectName = "NewebComponentMeta";
let O = Nt;
const xt = class xt {
  constructor(t, e) {
    this.connection = "unconnected", this.isAsync = !1, this.id = 0, this.id = t, this.selector = e;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return xt.objectName;
  }
  get serialized() {
    return {
      name: this.name,
      selector: this.selector,
      component: this.component,
      params: this.params,
      returnType: this.returnType,
      tools: this.tools
    };
  }
  async call(t) {
    return this.connection === "local" ? this.callLocal(t) : this.handlerRemote ? this.handlerRemote(this, t) : void 0;
  }
  callSync(t) {
    if (!this.isAsync && this.handlerLocal)
      return this.handlerLocal(t);
  }
  async callLocal(t) {
    if (this.handlerLocal)
      return this.isAsync ? await this.handlerLocal(t) : this.handlerLocal(t);
  }
};
xt.objectName = "MethodObject";
let G = xt;
const St = class St {
  constructor(t, e) {
    this.id = 0, this.threadManager = je, this.isWorker = !1, this.id = t, this.threadManagerName = this.threadManager.threadName, this.contextManager = e, this.threadManager.stop(), this.isWorker = e.isWorker, this.logger = e.getLogger(this), this.workerConnection = new oe(
      this.contextManager.createId(this),
      this.contextManager
    ), this.isWorker && this.workerConnection.setProvider(globalThis.self);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return St.objectName;
  }
  get hasWorker() {
    return !!this.worker;
  }
  async build() {
    if (this.worker) return this.workerConnection;
    this.logger.debug("create ThreadManager Worker");
    const t = new Worker(this.threadManager.url, {
      name: this.threadManager.threadName,
      type: "module",
      credentials: this.contextManager.config.credentials
    });
    return this.worker = t, this.workerConnection.setProvider(t), this.workerConnection.communication = this.contextManager.communication, this.workerConnection;
  }
  async destroy() {
    this.worker && this.worker.terminate();
  }
};
St.objectName = "NewebWorkerFactory";
let fe = St;
const Ut = class Ut {
  constructor(t, e, n) {
    this.id = 0, this.id = t, this.contextManager = e, this.app = e.app, this.logger = e.getLogger(this), this.observableFactory = n;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Ut.objectName;
  }
  buildFromScene(t, e) {
    let n, s;
    switch (e.scope) {
      case "app": {
        n = this.app.connections.get(e.name), n || (s = this.app.events.get(e.action), s || (s = this.observableFactory.build(e.action, null, "event"), this.app.events.set(e.action, s)));
        break;
      }
      case "thread": {
        n = this.app.scene.connections.get(e.name), n || (s = this.app.scene.events.get(e.action), s || (s = this.observableFactory.build(e.action, null, "event"), this.app.scene.events.set(e.action, s)));
        break;
      }
      case "scene": {
        n = t.connections.get(e.name), n || (s = t.events.get(e.action), s || (s = this.observableFactory.build(e.action, null, "event"), t.events.set(e.action, s)));
        break;
      }
      default:
        throw this.logger.warn("Connection scope not allowed in this context:", e), new Error(`[EventConnectionFactory] Connection scope not allowed in this context: ${e.scope}`);
    }
    if (n)
      return n;
    if (!s)
      throw this.logger.warn("Couldnt create host:", e), new Error(`[EventConnectionFactory]  Couldnt create host: ${e.scope}`);
    let i;
    const r = e.bind.target, o = e.bind.action;
    switch (r) {
      case "app": {
        i = this.app.events.get(o), i || (i = this.observableFactory.build(o, null, "event"), this.app.events.set(o, i));
        break;
      }
      case "thread": {
        i = this.app.scene.events.get(o), i || (i = this.observableFactory.build(o, null, "event"), this.app.events.set(o, i));
        break;
      }
      case "scene": {
        i = t.events.get(o), i || (i = this.observableFactory.build(o, null, "event"), this.app.events.set(o, i));
        break;
      }
      default: {
        if (!t.entityUidMap.get(r.entityId))
          throw this.logger.warn("Entity with the id not found in scene:", e), new Error(`Connection target not allowed in this context: ${e.bind.target}`);
        i = t.events.get(o), i || (i = this.observableFactory.build(o, null, "event"), this.app.events.set(o, i));
      }
    }
    if (!i)
      throw this.logger.warn("Couldnt create target:", e), new Error(`[EventConnectionFactory]  Couldnt create target: ${e.scope}`);
    switch (n = new B(this.contextManager.createId(this), this.contextManager, e.name, s, i, e.stream), e.scope) {
      case "app": {
        this.app.connections.set(e.name, n);
        break;
      }
      case "thread": {
        this.app.scene.connections.set(e.name, n);
        break;
      }
      case "scene": {
        t.connections.set(e.name, n);
        break;
      }
    }
    return n;
  }
  buildFromEntity(t, e, n) {
    let s = e.connections.get(n.name);
    if (s)
      return s;
    let i = e.events.get(n.action);
    if (i || (i = this.observableFactory.build(n.action, null, "event"), e.events.set(n.action, i)), !i)
      throw this.logger.warn("Couldnt create host:", n), new Error(`[EventConnectionFactory]  Couldnt create host: ${n.scope}`);
    let r;
    const o = n.bind.target, a = n.bind.action;
    switch (o) {
      case "app": {
        r = this.app.events.get(a), r || (r = this.observableFactory.build(a, null, "event"), this.app.events.set(a, r));
        break;
      }
      case "thread": {
        r = this.app.scene.events.get(a), r || (r = this.observableFactory.build(a, null, "event"), this.app.events.set(a, r));
        break;
      }
      case "scene": {
        r = t.events.get(a), r || (r = this.observableFactory.build(a, null, "event"), this.app.events.set(a, r));
        break;
      }
      default: {
        const c = t.entityUidMap.get(o.entityId);
        if (!c)
          throw this.logger.warn("Entity with the id not found in scene:", n), new Error(`Connection target not allowed in this context: ${n.bind.target}`);
        r = c.events.get(a), r || (r = this.observableFactory.build(a, null, "event"), c.events.set(a, r));
      }
    }
    if (!r)
      throw this.logger.warn("Couldnt create target:", n), new Error(`[EventConnectionFactory]  Couldnt create target: ${n.scope}`);
    return s = new B(this.contextManager.createId(this), this.contextManager, n.name, i, r, n.stream), e.connections.set(n.name, s), s;
  }
};
Ut.objectName = "EventConnectionFactory";
let ye = Ut;
const jt = class jt {
  constructor(t, e) {
    this.remoteMethods = {}, this.methodsFromHost = {}, this.hostMethods = {}, this.remoteMethodDefaultMap = /* @__PURE__ */ new Map(), this.remoteMethodMap = /* @__PURE__ */ new Map(), this.localMethodMap = /* @__PURE__ */ new Map(), this.knownComponents = /* @__PURE__ */ new Set(), this.id = 0, this.id = t, this.contextManager = e, this.threadName = e.threadName, this.logger = e.getLogger(this), this.engineId = e.engineId;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return jt.objectName;
  }
  get hostUrl() {
    return this.communication.hostUrl;
  }
  build(t, e) {
    return new ce(this.contextManager.createId(this), this.contextManager, this, t, e);
  }
  registerComponentMeta(t) {
    if (!this.knownComponents.has(t))
      for (const e of t.methods)
        this.registerMethod(t.selector, e.name, e.fn, e.config), this.knownComponents.add(t);
  }
  registerRemoteMethod(t, e, n) {
    const s = `${t}##${e}`;
    let i = this.remoteMethodMap.get(s);
    i && (i.connection = "remote"), i = this.remoteMethodDefaultMap.get(e), i && i.connection === "unconnected" && (i.connection = "remote", i.remoteId = t, this.remoteMethodDefaultMap.delete(e));
  }
  registerMethod(t, e, n, s) {
    const i = s?.scope || "both";
    if (i === "host" && !this.communication.isHost)
      return;
    if (i === "client" && this.communication.isHost)
      return;
    const r = `${t}@${this.contextManager.newebNameParser(e)}`, o = `${this.engineId}##${r}`, a = this.localMethodMap.get(o);
    if (a)
      return this.logger.debug("RPC method already registered", r), a;
    const c = new G(this.contextManager.createId(this), r);
    c.handlerLocal = n, c.connection = "local", c.tools = s?.tools, c.name = e, c.component = t;
    let p = !1;
    if (Se(n) && (p = !0), D(n) && (c.isAsync = !0, p = !0), !p) {
      this.logger.warn("RPC method type must be function or async function", e);
      return;
    }
    this.localMethodMap.set(o, c), (i === "host" || i === "both") && (this.hostMethods[r] = c.serialized);
    const f = this.remoteMethodMap.get(`${this.engineId}##${r}`);
    if (f && (f.connection === "remote" && this.logger.debug("RPC method will replaced with local one", f), f.connection === "unconnected" || f.connection === "remote")) {
      f.connection = "local", f.remoteId = void 0, f.handlerRemote = void 0, f.handlerLocal = n;
      return;
    }
    return c;
  }
  async callRemoteMethod(t, e, n) {
    try {
      if (t.connection === "unconnected") {
        this.logger.warn("RPC method is unconnected", t);
        return;
      }
      if (t.connection === "local") {
        const o = this.localMethodMap.get(`${n}##${t.selector}`);
        if (!o) {
          this.logger.warn("RPC method not found", t);
          return;
        }
        return o.isAsync ? await o.call(e) : o.call(e);
      }
      if (!t.remoteId) {
        this.logger.warn("RPC method is not connected to a remote", t);
        return;
      }
      const s = this.contextManager.communication, i = s.emit({
        from: s.engineId,
        to: t.remoteId,
        command: {
          action: "callMethod",
          method: t.selector,
          params: e
        }
      }), r = await i.onComplete();
      if (i.stage === "failed")
        this.logger.error("RPC call failed", t, e, r.error);
      else
        return r.data;
    } catch (s) {
      this.logger.error("RPC call failed", t, e, s);
    }
  }
  createRemoteMethod(t, e) {
    const n = async (i, r) => this.callRemoteMethod(i, r, e), s = new G(this.contextManager.createId(this), t);
    return s.handlerRemote = n, s.isAsync = !0, s.remoteId = e, this.remoteMethods[e]?.[t] && (s.connection = "remote"), s;
  }
  getMethod(t, e) {
    const n = this.contextManager.newebNameParser(t);
    if (e?.local) return this.localMethodMap.get(`${this.engineId}##${n}`);
    if (e?.engineId) {
      let s = this.remoteMethodMap.get(`${e.engineId}##${n}`);
      return s || (s = this.createRemoteMethod(n, e.engineId), this.remoteMethodMap.set(`${e.engineId}##${n}`, s), s);
    } else {
      let s = this.localMethodMap.get(`${this.engineId}##${n}`);
      if (s || (s = this.remoteMethodMap.get(`${this.engineId}##${n}`), s)) return s;
      let i = this.findMethod(n);
      return s = this.createRemoteMethod(n, i ?? this.engineId), i || (s.remoteId = void 0), this.remoteMethodMap.set(`${this.engineId}##${n}`, s), this.remoteMethodDefaultMap.set(n, s), s;
    }
  }
  findMethod(t) {
    for (const e of Object.keys(this.remoteMethods))
      if (this.remoteMethods[e][t])
        return e;
  }
};
jt.objectName = "NewebRpcFactory";
let we = jt;
const Rt = class Rt {
  constructor(t, e, n) {
    this.id = 0, this.id = t, this.contextManager = e, this.rpcFactory = n;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Rt.objectName;
  }
  build() {
    if (this.websocket) return this.websocket;
    if (!this.contextManager.isHost)
      return this.websocket = new ue(
        this.contextManager.createId(this),
        this.contextManager,
        this.rpcFactory
      ), this.websocket;
  }
};
Rt.objectName = "NewebWebsocketFactory";
let be = Rt;
const Tt = class Tt {
  constructor(t, e, n) {
    this.id = 0, this.id = t, this.contextManager = e, this.rpcFactory = n;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Tt.objectName;
  }
  build() {
    if (this.openApi) return this.openApi;
    if (!this.contextManager.isHost)
      return this.openApi = new de(
        this.contextManager.createId(this),
        this.contextManager,
        this.rpcFactory
      ), this.openApi;
  }
};
Tt.objectName = "NewebHttpFactory";
let Me = Tt;
const $t = class $t {
  constructor(t, e, n) {
    this.id = 0, this.id = t, this.contextManager = e, this.logger = e.getLogger(this), this.options = n, this.config = new le(
      this.contextManager.createId(this),
      this.contextManager,
      this.options
    );
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return $t.objectName;
  }
  build() {
    return this.config;
  }
  setMainScene(t) {
    this.config.mainScene = t;
  }
};
$t.objectName = "NewebConfigFactory";
let Fe = $t;
const Lt = class Lt {
  constructor(t, e, n, s, i, r, o, a, c, p, f) {
    this.methods = /* @__PURE__ */ new Map(), this.id = 0, this.id = t, this.contextManager = e, this.observableFactory = n, this.logger = this.contextManager.getLogger(this), this.pathFactory = s, this.eventDispatcherFactory = i, this.sceneFactory = r, this.libraryFactory = c, this.componentFactory = p, this.resourceFactory = o, this.rpcFactory = a, this.uiComponentFactory = f;
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Lt.objectName;
  }
  get rpcMethods() {
    return this.rpcFactory.localMethodMap;
  }
  get components() {
    return this.componentFactory.componentDictionaryByType;
  }
  buildTool(t, e) {
    if (!t.config?.tools?.isToolComponent) {
      const i = this.contextManager.nameFromNamespace(t.name, t.namespace, "component");
      this.logger.warn(`@[${i}] tool can be disabled in production mode please marke component as a tool`, t.url);
    }
    return new ge(
      this.contextManager.createId(this),
      this.contextManager,
      this.observableFactory,
      this,
      this.libraryFactory,
      this.pathFactory,
      this.eventDispatcherFactory,
      this.sceneFactory,
      this.resourceFactory,
      this.rpcFactory,
      this.componentFactory,
      this.uiComponentFactory,
      e,
      t
    );
  }
};
Lt.objectName = "NewebToolFactory";
let Ce = Lt;
const sn = "neweb.core", rn = "neweb.core.runtime", T = Symbol.for(sn), Et = class Et {
  constructor(t) {
    this.runtime = "maintained", this.engineId = crypto.randomUUID(), this.isWorker = !1, this.version = "0.9.6", this.id = 0, this.start = performance.now(), this.threadName = t?.threadName || "main", this.isWorker = !!t?.worker, this.isWorker && t?.worker.threadId && (this.engineId = t.worker.threadId);
    const e = globalThis;
    this.runtime = A.detectRuntime(), e[T] ? e[T].set(this.engineId, this) : (e[T] = /* @__PURE__ */ new Map(), e[T].set(this.engineId, this)), this.engines = e[T], this.contextManager = new A(this, t), this.id = this.contextManager.createId(this), this.logger = this.contextManager.getLogger(this), this.logger.debug("Neweb instance created", this);
  }
  get url() {
    return import.meta.url;
  }
  get objectName() {
    return Et.objectName;
  }
  get running() {
    return this.running;
  }
  get loaded() {
    return this._loaded.promise;
  }
  async shutDown() {
    if (!this._running)
      return;
    const t = {
      start: this.start,
      stop: 0
    };
    try {
      t.errors = await this.contextManager.destroy(), t.stop = performance.now(), this._running.resolve(t);
    } catch (e) {
      t.errors = [e];
    }
  }
  async startFromUrl(t) {
    if (!this._running)
      this._running = Promise.withResolvers(), this._loaded = Promise.withResolvers();
    else
      return this._running.promise;
    try {
      const e = await this.contextManager.buildRoot(t);
      if (this._loaded.resolve(!0), !e)
        throw new Error(`something went wrong: ${e}`);
    } catch (e) {
      const n = await this.onDestroy(
        [e]
      );
      this.logger.error("while startFromUrl", e), this._running.resolve(n);
    }
    return this._running.promise;
  }
  async onDestroy(t) {
    const e = {
      start: this.start,
      stop: performance.now(),
      errors: t
    };
    try {
      await this.contextManager.destroy();
    } catch (n) {
      e.errors = [n];
    }
    return this.engines.delete(this.engineId), e;
  }
};
Et.objectName = "Neweb";
let Ie = Et;
export {
  sn as NEWEB,
  rn as NEWEB_RUNTIME,
  Ie as Neweb
};
//# sourceMappingURL=neweb.ts.js.map
