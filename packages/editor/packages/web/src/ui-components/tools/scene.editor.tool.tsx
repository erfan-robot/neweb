import React, { useState } from "react";

// Typdefinitionen
export type Scene = { id: string; name: string; entityIds: string[] };
export type Entity = { id: string; name: string; componentIds: string[] };
export type ComponentType = { id: string; name: string; properties: Record<string, unknown> };
export type Resource = { id: string; name: string; type: string };

export function SceneEditor() {
  // Beispiel-States für Szenen, Entities, Components, Resources
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [components, setComponents] = useState<ComponentType[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);

  // Hilfsfunktionen zum Hinzufügen
  const addScene = () => setScenes([...scenes, { id: crypto.randomUUID(), name: `Scene ${scenes.length + 1}`, entityIds: [] }]);
  const addEntity = () => setEntities([...entities, { id: crypto.randomUUID(), name: `Entity ${entities.length + 1}`, componentIds: [] }]);
  const addComponent = () => setComponents([...components, { id: crypto.randomUUID(), name: `Component ${components.length + 1}`, properties: {} }]);
  const addResource = () => setResources([...resources, { id: crypto.randomUUID(), name: `Resource ${resources.length + 1}`, type: "" }]);

  return (
    <div style={{ padding: 16 }}>
      <h2>Scene Editor</h2>
      <div style={{ display: "flex", gap: 24 }}>
        <div>
          <h3>Scenes <button onClick={addScene}>+</button></h3>
          <ul>{scenes.map((s) => <li key={s.id}>{s.name}</li>)}</ul>
        </div>
        <div>
          <h3>Entities <button onClick={addEntity}>+</button></h3>
          <ul>{entities.map((e) => <li key={e.id}>{e.name}</li>)}</ul>
        </div>
        <div>
          <h3>Components <button onClick={addComponent}>+</button></h3>
          <ul>{components.map((c) => <li key={c.id}>{c.name}</li>)}</ul>
        </div>
        <div>
          <h3>Resources <button onClick={addResource}>+</button></h3>
          <ul>{resources.map((r) => <li key={r.id}>{r.name}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
