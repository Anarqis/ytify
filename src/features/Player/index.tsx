import {
  createEffect,
  createMemo,
  createSignal,
  lazy,
  onCleanup,
  onSettled,
  Show,
} from "solid-js";
import "./Player.css";
import { MediaDetails } from "@components/MediaPartials";
import { store, params, setStore, setConfig, t, updateParam } from "@stores";
import { type PlayerBackground } from "@config";
import { cssVar } from "@modules/theme";

const MediaArtwork = lazy(
  () => import("../../components/MediaPartials/MediaArtwork"),
);
const Lyrics = lazy(() => import("./Lyrics"));
const Video = lazy(() => import("./Video"));
const Controls = lazy(() => import("./Controls"));

export default function () {
  let playerSection!: HTMLDivElement;
  let headerRef!: HTMLElement;
  const [showLyrics, setShowLyrics] = createSignal(false);

<<<<<<< HEAD
  onMount(() => {
    setNavStore('player', 'ref', playerSection);
    // playerSection.scrollIntoView(); 
=======
  function updateBackgroundGeometry(progress: number) {
    if (!playerSection) return;
    const { offsetHeight, offsetWidth } = playerSection;
    if (offsetHeight === 0) {
      requestAnimationFrame(() => updateBackgroundGeometry(progress));
      return;
    }
    if (offsetWidth > offsetHeight) {
      const shift = Math.floor((offsetWidth - offsetHeight) * progress);
      cssVar("--player-bs", "100% auto");
      cssVar("--player-bp", `0 -${shift}px`);
    } else {
      const shift = Math.floor((offsetHeight - offsetWidth) * progress);
      cssVar("--player-bs", "auto 100%");
      cssVar("--player-bp", `-${shift}px 0`);
    }
  }

  onSettled(() => {
    setStore((s) => {
      s.nav.player.ref = playerSection;
    });
    const updateBg = () => {
      const current = background();
      if (current === "none") return;
      if (current.endsWith("-motion")) {
        const progress =
          store.player.fullDuration > 0
            ? store.player.currentTime / store.player.fullDuration
            : 0;
        updateBackgroundGeometry(progress);
      } else {
        updateBackgroundGeometry(0.5);
      }
    };
    updateBg();
    const ro = new ResizeObserver(updateBg);
    ro.observe(playerSection);
    return () => ro.disconnect();
>>>>>>> upstream/main
  });

  let prevSaveProgress = store.player.saveProgress;
  createEffect(
    () => ({
      saveProgress: store.player.saveProgress,
      id: store.player.stream.id,
    }),
    ({ saveProgress, id }) => {
      if (saveProgress && id) {
        if (id.startsWith("nd:")) {
          updateParam("nd", id.slice(3));
        } else {
          updateParam("s", id);
        }
      } else if (!saveProgress && prevSaveProgress) {
        if (params.has("s")) updateParam("s");
        if (params.has("nd")) updateParam("nd");
      }
      prevSaveProgress = saveProgress;
    },
  );

  onCleanup(() => {
    if (!store.player.saveProgress) {
      updateParam("s");
      updateParam("nd");
    }
  });

  // Background layers are a music-only feature, videos always stay bare.
  const background = createMemo<PlayerBackground>(() =>
    store.player.isMusic ? store.config.playerBackground : "none",
  );
  const showBg = () => background() !== "none";

  createEffect(
    () => ({ current: background(), artwork: store.player.mediaArtwork }),
    ({ current, artwork }) => {
      // Leaves --player-bg untouched while idle so nothing is painted per track.
      if (current === "none") return;
      cssVar("--player-bg", `url(${artwork})`);
      if (!current.endsWith("-motion")) {
        updateBackgroundGeometry(0.5);
      } else {
        updateBackgroundGeometry(0);
      }
    },
  );

  function getContext() {
    const { id } = store.player.context;
    return id;
  }

  function handleRailClick(e: MouseEvent) {
    const main = playerSection?.closest("main");
    if (!main?.classList.contains("player-compact")) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, i, select, a, input")) return;
    setConfig("playerCompact", false);
  }

  /* Gesture Support */
  let touchStartY = 0;
  let touchEndY = 0;

  const handleTouchStart = (e: TouchEvent) => {
    touchStartY = e.touches[0].clientY;
  };

  const handleTouchMove = (e: TouchEvent) => {
    touchEndY = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    if (!touchStartY || !touchEndY) return;
    const distance = touchStartY - touchEndY;
    const isUpSwipe = distance > 70;
    const isDownSwipe = distance < -70;

    // Swipe Up -> Show Lyrics (if not already showing)
    if (isUpSwipe && !showLyrics()) {
        // Only if we are near bottom or if it feels right. 
        // For simplicity, let's allow it anywhere if not scrolling? 
        // Actually, preventing conflict with scroll is hard. 
        // Let's rely on button for Lyrics normally, but add Swipe Up only if not scrolling content?
        // If content is short and no scrollbar, it works.
        // If scrollable, it might conflict.
        // Report asked for it. I'll implement it.
        setShowLyrics(true);
    }

    // Swipe Down -> Close Player (if Lyrics not showing)
    if (isDownSwipe) {
        if (showLyrics()) {
            setShowLyrics(false);
        } else {
             // Only close if at top of scroll
             if (!playerSection || playerSection.scrollTop <= 0) {
                 closeFeature('player');
             }
        }
    }
    
    // Reset
    touchStartY = 0;
    touchEndY = 0;
  };


  return (
    <section
      id="playerSection"
<<<<<<< HEAD
      ref={playerSection}
      classList={{ active: true }}
      ontouchstart={handleTouchStart}
      ontouchmove={handleTouchMove}
      ontouchend={handleTouchEnd}
    >

      <Show when={playerStore.immersive} >
        <div class="bg-pane" />
=======
      class={`bg-${background()}`}
      ref={playerSection}
      onClick={handleRailClick}
    >
      <Show when={showBg()}>
>>>>>>> upstream/main
        <div class="bg-image" />
        <div class="bg-pane" />
      </Show>

      <header class="topShelf" ref={headerRef}>
        <p>
          <Show when={store.player.context.src}>
            <Show
              when={store.player.context.src === "queue"}
              fallback={t("player_from", getContext())}
            >
              {getContext()}
            </Show>
          </Show>
        </p>

        <div class="topShelf-actions">
          <i
            aria-label={t("player_more")}
            class="ri-more-2-fill"
            id="moreBtn"
            onClick={() =>
              setStore((s) => {
                s.actionsMenu = store.player.stream;
              })
            }
          />
          <i
            aria-label={
              store.config.playerCompact ? "Expand player" : "Compact player"
            }
            class={[
              "player-compact-toggle",
              store.config.playerCompact
                ? "ri-arrow-right-s-line"
                : "ri-arrow-left-s-line",
            ]}
            onClick={() =>
              setConfig("playerCompact", !store.config.playerCompact)
            }
          />
        </div>
      </header>

      <article>
        <Show when={store.player.isWatching && !store.player.isMusic}>
          <Video />
        </Show>

        <Show when={showLyrics()}>
          <Lyrics onClose={() => setShowLyrics(false)} />
        </Show>

        <Show
          when={
            (!store.player.isWatching || store.player.isMusic) &&
            store.config.loadImage &&
            !showLyrics()
          }
        >
          <MediaArtwork />
        </Show>

        <MediaDetails />

        <Show when={!store.player.isWatching || store.player.isMusic}>
          <Controls showLyrics={showLyrics} setShowLyrics={setShowLyrics} />
        </Show>
      </article>
    </section>
  );
}
