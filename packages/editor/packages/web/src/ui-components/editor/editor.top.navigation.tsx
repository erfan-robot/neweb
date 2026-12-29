import { createSignal } from "solid-js";
import { newebSolidApp } from "./../providers/solid/solid.context.ts";
import { effect } from "solid-js/web";

export default function EditorTopNavigation() {
  const [newebTool] = newebSolidApp.newebTool;
  const [theme, setTheme] = newebSolidApp.theme;
  const [isConnected, setIsConnected] = createSignal(newebTool()?.config.communication.serverClientCommunication.isConnected);

  function toggleDark() {
    const switchedTheme = theme() === "dark" ? "light" : "dark";
    localStorage.setItem("neweb-theme", switchedTheme);
    setTheme(switchedTheme);
    document.documentElement.setAttribute("data-theme", switchedTheme);
  }

  effect(() => {
    setIsConnected(newebTool()?.config.communication.serverClientCommunication.isConnected);
  });

  return (
    <div class="navbar z-50 max-h-[4rem] h-[4rem] top-0 left-0 absolute bg-base-100 shadow-sm max-w-full w-full m-0 overflow-hidden">
      <div class="navbar-start">
        <div class="dropdown">
          <div tabindex="0" role="button" class="btn btn-ghost md:hidden">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h8m-8 6h16" /> </svg>
          </div>
          <ul
            tabindex="0"
            class="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
            <li><a>Item 1</a></li>
            <li>
              <a>Parent</a>
              <ul class="p-2">
                <li><a>Submenu 1</a></li>
                <li><a>Submenu 2</a></li>
              </ul>
            </li>
            <li><a>Item 3</a></li>
          </ul>
        </div>
        <a class="btn btn-ghost text-xl">Neweb</a>
      </div>
      <div class="navbar-end hidden md:flex items-center gap-2">
        <ul class="menu menu-horizontal px-1">
          <li><a>Item 1</a></li>
          <li>
            <details>
              <summary>Parent</summary>
              <ul class="p-2">
                <li><a>Submenu 1</a></li>
                <li><a>Submenu 2</a></li>
              </ul>
            </details>
          </li>
          <li><a>Item 3</a></li>
        </ul>
        {/* Darkmode Toggle */}
        <button type="button" class="btn btn-square btn-ghost" onClick={toggleDark} title="Toggle Darkmode">
          {theme() == "light" ? (
            // Moon icon
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" />
            </svg>
          ) : (
            // Sun icon
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="2" fill="none" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 1v2m0 18v2m11-11h-2M3 12H1m16.95 6.95l-1.41-1.41M6.46 6.46L5.05 5.05m12.02 0l-1.41 1.41M6.46 17.54l-1.41 1.41" />
            </svg>
          )}
        </button>
        {/* Connection Indicator */}
        <span
          class="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium"
          title={isConnected() ? "Connected" : "Disconnected"}
        >
          {isConnected() ? (
            <div class="inline-flex items-center">
             <div class="status status-info"></div>
              <span class="px-2">Connected</span>
            </div>
          ) : (
            <div class="inline-flex items-center">
              <div class="status status-warning"></div>
              <span class="px-2">Disconnected</span>
            </div>
          )}
        </span>
      </div>
    </div>
  );
}