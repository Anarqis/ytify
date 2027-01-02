<<<<<<< HEAD
import { For, Show } from 'solid-js';
import { render } from 'solid-js/web';
import './NavBar.css';
import { config, setConfig } from '@lib/utils';
import { navStore, setNavStore, store, setStore, t } from '@lib/stores';

type NavItem = {
    id: 'Hub' | 'Library' | 'Search' | 'Settings',
    icon: string,
    activeIcon: string,
    labelKey: TranslationKeys,
    action: () => void
};

export default function() {

  function saveHome(name: 'Hub' | 'Library' | 'Search') {
      if (store.homeView === name && navStore.home.state) {
        setNavStore('home', 'state', false);
      } else {
        setStore('homeView', name);
        setConfig('home', name);
        setNavStore('home', 'state', true);
        navStore.home.ref?.scrollIntoView();
      }
      if (navStore.settings.state) setNavStore('settings', 'state', false);
  }
  
  function toggleSettings() {
      setNavStore('settings', 'state', !navStore.settings.state);
  }

  const items: NavItem[] = [
    { 
        id: 'Hub', 
        labelKey: 'nav_hub', 
        icon: 'ri-home-5-line', 
        activeIcon: 'ri-home-5-fill',
        action: () => saveHome('Hub')
    },
    { 
        id: 'Search', 
        labelKey: 'nav_search', 
        icon: 'ri-search-2-line', 
        activeIcon: 'ri-search-2-fill',
        action: () => saveHome('Search')
    },
    { 
        id: 'Library', 
        labelKey: 'nav_library', 
        icon: 'ri-archive-stack-line', 
        activeIcon: 'ri-archive-stack-fill',
        action: () => saveHome('Library')
    },
    {
        id: 'Settings',
        labelKey: 'nav_settings',
        icon: 'ri-settings-4-line',
        activeIcon: 'ri-settings-4-fill',
        action: () => toggleSettings()
    }
  ];

  const isActive = (id: string) => {
      if (id === 'Settings') return navStore.settings.state;
      return navStore.home.state && store.homeView === id && !navStore.settings.state;
  };

  const openLogin = () => {
    import('@components/Login').then((Login) => {
      render(() => <Login.default />, document.body);
    });
  };
=======
import { Show } from "solid-js";
import { store, openSubView, t, getList } from "@stores";
import { fetchCollection } from "@modules/library";
>>>>>>> upstream/main

export default function NavBar() {
  return (
<<<<<<< HEAD
    <nav class="main-nav">
      <div class="nav-logo">
          <i class="ri-music-2-fill"></i>
          <span class="nav-logo-text">Ytify</span>
      </div>

      <div class="nav-items">
          <For each={items}>
              {(item) => (
                  <button
                    class="nav-item"
                    classList={{ active: isActive(item.id) }}
                    onclick={() => item.action()}
                    aria-label={t(item.labelKey)}
                  >
                      <i class={isActive(item.id) ? item.activeIcon : item.icon}></i>
                      <span class="nav-label">{t(item.labelKey)}</span>
                  </button>
              )}
          </For>
      </div>

      {/* User/Login Button */}
      <Show
        when={config.dbsync}
        fallback={
          <button type="button" class="nav-user-btn" onclick={openLogin} aria-label="Sign In">
            <i class="ri-user-add-line"></i>
            <span class="nav-label">Sign In</span>
          </button>
        }
      >
        <button type="button" class="nav-user-btn signed-in" aria-label="Account">
          <i class="ri-user-fill"></i>
          <span class="nav-label">Account</span>
        </button>
      </Show>
=======
    <nav class="app-navbar">
      <i
        aria-label={t("nav_queue")}
        class={["ri-order-play-fill", { on: store.nav.active === "queue" }]}
        onClick={() => {
          if (store.nav.active === "queue") {
            store.nav.queue.ref?.scrollIntoView({ behavior: "smooth" });
          } else {
            openSubView("queue");
          }
        }}
      ></i>

      <i
        aria-label={t("nav_search")}
        class={[
          "ri-search-2-" + (store.nav.active === "search" ? "fill" : "line"),
          { on: store.nav.active === "search" },
        ]}
        onClick={() => {
          if (store.nav.active === "search") {
            store.nav.search.ref?.scrollIntoView({ behavior: "smooth" });
          } else {
            openSubView("search");
          }
        }}
      ></i>

      <i
        aria-label={t("nav_discover")}
        class={[
          "ri-compass-3-" + (store.nav.active === "discover" ? "fill" : "line"),
          { on: store.nav.active === "discover" },
        ]}
        onClick={() => {
          if (store.nav.active === "discover") {
            store.nav.discover.ref?.scrollIntoView({ behavior: "smooth" });
          } else {
            openSubView("discover");
          }
        }}
      ></i>

      <i
        aria-label={t("nav_library")}
        class={[
          "ri-archive-stack-" +
            (store.nav.active === "library" ? "fill" : "line"),
          { on: store.nav.active === "library" },
        ]}
        onClick={() => {
          if (store.nav.active === "library") {
            store.nav.library.ref?.scrollIntoView({ behavior: "smooth" });
          } else {
            openSubView("library");
          }
        }}
      ></i>

      <Show when={store.config.navidrome}>
        <i
          aria-label={t("nav_navidrome")}
          class={[
            "ri-server-" + (store.nav.active === "navidrome" ? "fill" : "line"),
            { on: store.nav.active === "navidrome" },
          ]}
          onClick={() => {
            if (store.nav.active === "navidrome") {
              store.nav.navidrome.ref?.scrollIntoView({ behavior: "smooth" });
            } else {
              openSubView("navidrome");
            }
          }}
        ></i>
      </Show>

      <i
        aria-label={t("nav_list")}
        class={[
          "ri-play-list-2-fill nav-list-btn",
          { on: store.nav.active === "list" },
        ]}
        onClick={() => {
          if (store.nav.active === "list") {
            store.nav.list.ref?.scrollIntoView({ behavior: "smooth" });
          } else if (store.drawer.lastList) {
            const { id, type, shared } = store.drawer.lastList;
            if (type === "collection") fetchCollection(id, shared);
            else getList(id, type as any);
          } else {
            openSubView("list");
          }
        }}
      ></i>
>>>>>>> upstream/main
    </nav>
  );
}
