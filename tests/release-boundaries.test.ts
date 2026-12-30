import {inspectReleaseGraph} from "../tools/release-boundaries.ts";
const check=(condition:unknown,message:string)=>{if(!condition)throw Error(message);};
const base='file:///project/packages/';
Deno.test('release boundary detects forbidden runtime to adapter cycle and DOM library import',()=>{
 const runtime=base+'engine/packages/core/a.ts',adapter=base+'adapters/b.ts';
 const graph={modules:[{specifier:runtime,dependencies:[{specifier:'adapter',code:{specifier:adapter}},{specifier:'domlib',code:{specifier:'npm:solid-js'}}]},{specifier:adapter,dependencies:[{specifier:'runtime',code:{specifier:runtime}}]}]};
 const result=inspectReleaseGraph(graph);check(!result.ok&&result.forbidden.length===2&&result.crossLayerCycleEdges.length===2,'forbidden edges and both cycle directions detected');
});
Deno.test('known historical type-only api cycle is named without hiding a new reverse import',()=>{
 const api=base+'engine/packages/api/api.d.ts',core=base+'engine/packages/core/index.d.ts';
 const graph={modules:[{specifier:api,dependencies:[{specifier:'core',type:{specifier:core}}]},{specifier:core,dependencies:[{specifier:'api',type:{specifier:api}}]}]};
 const result=inspectReleaseGraph(graph);check(result.ok&&result.legacyTypeEdges.length===1&&result.crossLayerCycleEdges.length===2,'historical exact type debt reported');
 const bad={modules:[{specifier:api,dependencies:[{specifier:'core',code:{specifier:core}}]}]};check(!inspectReleaseGraph(bad).ok,'new runtime edge not excused');
});
