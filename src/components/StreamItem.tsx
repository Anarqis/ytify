import { Accessor, Show, createSignal } from "solid-js";
import "./StreamItem.css";
import {
<<<<<<< HEAD
  config,
  hostResolver,
  player,
  removeFromCollection,
  getCollectionItems,
} from "@lib/utils";
import { generateImageUrl } from "@lib/utils/image";
import {
  listStore,
  setNavStore,
  setPlayerStore,
  setStore,
  setQueueStore,
  navStore,
  playerStore,
  queueStore,
  store,
} from "@lib/stores";

export default function (data: {
  id: string;
  title: string;
  author?: string;
  duration: string;
  uploaded?: string;
  authorId?: string;
  views?: string;
  img?: string;
  albumId?: string;
  draggable?: boolean;
  context?: {
    src: Context;
    id: string;
  };
  mark?: {
    mode: Accessor<boolean>;
    set: (id: string) => void;
    get: (id: string) => boolean;
  };
  removeMode?: boolean;
}) {
  const [getImage, setImage] = createSignal("");
=======
  hostResolver,
  generateImageUrl,
  isTopicAuthor,
  stripTopic,
} from "@utils";
import { store, setStore, getList } from "@stores";
import { removeFromCollection, getCollectionItems } from "@modules/library";
import { player } from "@modules/playback";
import { getCachedThumbnailUrl } from "@modules/audioCache";

export default function (
  data: YTItem & {
    draggable?: boolean;
    inQueue?: boolean;
    context?: {
      src: Context;
      id: string;
    };
    mark?: {
      mode: Accessor<boolean>;
      set: (id: string) => void;
      get: (id: string) => boolean;
    };
    removeMode?: boolean;
  },
) {
  const isAlbum =
    data.context?.id.startsWith("MPREb") || store.list.type === "album";
  const isFromArtist = data.context?.id?.startsWith("Artist - ");
  const isMusic = isTopicAuthor(data.author);
  const music =
    data.type === "song" ||
    data.context?.id === "favorites" ||
    isFromArtist ||
    (data.context?.src === "queue" && isMusic);

  const [getImage, setImage] = createSignal(
    store.config.loadImage && !isAlbum
      ? generateImageUrl(data.img || data.id, "mq", music)
      : "",
  );

>>>>>>> upstream/main
  let parent!: HTMLAnchorElement;

  function handleThumbnailLoad(e: Event) {
    const src = getImage();
<<<<<<< HEAD

    if (img.naturalWidth !== 120) {
      parent?.classList.remove("ravel");
      return;
    }
    if (src.includes("webp"))
      setImage(src.replace(".webp", ".jpg").replace("vi_webp", "vi"));
    else {
      if (data.context) removeFromCollection(data.context?.id, [data.id]);
=======
    if (src.startsWith("blob:") || src.includes("/logo/x192.png")) {
      parent.classList.remove("ravel");
      return;
    }

    const img = e.target as HTMLImageElement;

    // YouTube returns a 120x90 image for deleted/unavailable video thumbnails on i.ytimg.com
    if (
      src.includes("i.ytimg.com") &&
      img.naturalWidth === 120 &&
      img.naturalHeight === 90
    ) {
      if (src.includes("vi_webp")) {
        setImage(src.replace(".webp", ".jpg").replace("vi_webp", "vi"));
        return;
      }
      // Only local collections can own library entries. Other contexts (e.g.
      // search queries, channels, playlists, albums) use arbitrary ids that
      // are not collection keys.
      if (data.context?.src === "collection") {
        removeFromCollection(data.context.id, [data.id]);
      }
      return;
>>>>>>> upstream/main
    }

    parent.classList.remove("ravel");
  }

  function handleThumbnailError() {
<<<<<<< HEAD
    const src = getImage();
    setImage(
      src.includes("vi_webp")
        ? src.replace(".webp", ".jpg").replace("vi_webp", "vi")
        : "/logo192.png", // Fallback
    );
    parent?.classList.remove("ravel");
  }

  const isAlbum = data.context?.id.startsWith("Album");
  const isFromArtist = data.context?.id?.startsWith("Artist - ");
  const isMusic = data.author?.endsWith("- Topic");

  // Basic Live detection from views/duration
  const isLive = () =>
    data.duration === "LIVE" ||
    data.views?.includes("watching") ||
    data.views?.includes("spectateurs");

  if (config.loadImage && !isAlbum)
    setImage(
      generateImageUrl(
        data.img || data.id,
        "mq",
        data.context?.id === "favorites" ||
          isFromArtist ||
          ((data.context?.src === "queue" || data.context?.src === "standby") &&
            isMusic),
      ),
    );

  return (
    <a
      class="content-card"
      classList={{
        ravel: config.loadImage && !isAlbum,
        marked: data.mark?.get(data.id),
        delete: data.removeMode,
      }}
=======
    getCachedThumbnailUrl(data.id, music).then((cached) => {
      if (cached) {
        setImage(cached);
        parent.classList.remove("ravel");
        return;
      }
      const src = getImage();
      // 1. If custom data.img failed, try the video's YouTube thumbnail via proxy
      if (data.img && src.includes(data.img) && data.id) {
        setImage(generateImageUrl(data.id, "mq", music));
        return;
      }
      // 2. If webp via proxy failed, try jpg via proxy
      if (src.includes("vi_webp")) {
        setImage(src.replace(".webp", ".jpg").replace("vi_webp", "vi"));
        return;
      }
      // 3. If proxy failed or jpg via proxy failed, try direct i.ytimg.com
      if (src.includes("wsrv.nl") && data.id) {
        setImage(`https://i.ytimg.com/vi/${data.id}/mqdefault.jpg`);
        return;
      }
      // 4. Final fallback to logo
      setImage("/logo/x192.png");
      parent.classList.remove("ravel");
    });
  }

  if (store.config.loadImage && !isAlbum) {
    getCachedThumbnailUrl(data.id, music).then((cached) => {
      if (cached) setImage(cached);
    });
  }

  return (
    <a
      class={[
        "streamItem card card--interactive",
        {
          ravel: store.config.loadImage && !isAlbum,
          marked: data.mark?.get(data.id),
          delete: data.removeMode,
        },
      ]}
>>>>>>> upstream/main
      href={hostResolver("/watch?v=" + data.id)}
      ref={parent}
      onClick={(e) => {
        e.preventDefault();

        if (data.removeMode) {
<<<<<<< HEAD
          setQueueStore("list", (list) =>
            list.filter((item) => item.id !== data.id),
          );
=======
          setStore((s) => {
            const index = s.queue.list.findIndex(
              (item) =>
                item.id === data.id &&
                item.context?.id === data.context?.id &&
                item.context?.src === data.context?.src,
            );
            if (index !== -1) s.queue.list.splice(index, 1);
          });
>>>>>>> upstream/main
          return;
        }

        if (data.mark?.mode()) {
          data.mark.set(data.id);
          return;
        }

<<<<<<< HEAD
        // Logic to stop propagation if clicking actions
        const target = e.target as HTMLElement;
        if (
          !target.closest(".card-action") &&
          !target.closest(".card-handle")
        ) {
          setPlayerStore("stream", {
            id: data.id,
            title: data.title,
            author: data.author || "",
            duration: data.duration,
            authorId: data.authorId || "",
          });

          if (data.albumId) setPlayerStore("stream", "albumId", data.albumId);
          else if (playerStore.stream.albumId)
            setPlayerStore("stream", "albumId", undefined);

          if (data.context)
            setPlayerStore("context", {
              id: data.context.id,
              src: data.context.src,
            });

          const isPortrait = matchMedia("(orientation:portrait)").matches;

          // Responsive logic from existing code
          if (isPortrait || config.landscapeSections === "1") {
            setNavStore("player", "state", Boolean(config.watchMode));
            if (config.watchMode) navStore.player.ref?.scrollIntoView();
          }

          // Contextual fill (ZigZag queue) logic
          if (
            config.contextualFill &&
            (data.context?.src === "collection" ||
              data.context?.src === "playlists" ||
              data.context?.src === "standby") &&
=======
        if (!e.target.classList.contains("ri-more-2-fill")) {
          if (store.player.stream.id) {
            setStore((s) => {
              s.queue.history.unshift({ ...s.player.stream });
            });
          }

          setStore((s) => {
            s.player.stream = {
              id: data.id,
              title: data.title,
              author: data.author || "",
              duration: data.duration,
              authorId: data.authorId || "",
              ...(data.albumId ? { albumId: data.albumId } : {}),
            };
            s.player.context = {
              id: data.context?.id || "",
              src: data.context?.src || "",
            };
          });

          const isPortrait = matchMedia("(orientation:portrait)").matches;

          if (isPortrait) {
            setStore((s) => {
              s.nav.player.state = Boolean(store.config.watchMode);
            });

            if (store.config.watchMode) store.nav.player.ref?.scrollIntoView();
          }

          if (
            store.config.contextualFill &&
            (data.context?.src === "collection" ||
              data.context?.src === "playlists") &&
>>>>>>> upstream/main
            data.context?.id !== "history"
          ) {
            const collectionItems =
              data.context.src === "collection"
                ? getCollectionItems(data.context.id)
<<<<<<< HEAD
                : data.context.src === "standby"
                  ? queueStore.standby
                  : listStore.list;
=======
                : store.list.list;
>>>>>>> upstream/main
            const currentIndex = collectionItems.findIndex(
              (item) => item.id === data.id,
            );
            if (currentIndex !== -1) {
              const zigzagQueue: TrackItem[] = [];
              let left = currentIndex - 1;
              let right = currentIndex + 1;
              const len = collectionItems.length;

              const historyIds = new Set(store.queue.history.map((i) => i.id));

              while (left >= 0 || right < len) {
                if (right < len) {
                  const item = collectionItems[right++];
                  if (!historyIds.has(item.id)) zigzagQueue.push(item);
                }
                if (left >= 0) {
                  const item = collectionItems[left--];
                  if (!historyIds.has(item.id)) zigzagQueue.push(item);
                }
              }
<<<<<<< HEAD
              setQueueStore("list", zigzagQueue);
=======
              setStore((s) => {
                s.queue.list = zigzagQueue;
              });
>>>>>>> upstream/main
            }
          }

          player(data.id);

<<<<<<< HEAD
          if (data.context?.src === "queue") {
            const indexToRemove = parseInt(data.context.id, 10);
            setQueueStore("list", (list) =>
              list.filter((_, idx) => idx !== indexToRemove),
            );
          }
        }
      }}
    >
      <div class="card-media">
        <Show
          when={!isAlbum && config.loadImage}
          fallback={<div class="placeholder">{data.duration}</div>}
        >
          <img
            crossorigin="anonymous"
            onerror={handleThumbnailError}
            onload={handleThumbnailLoad}
            src={getImage()}
          />
          <Show
            when={isLive()}
            fallback={<span class="card-duration">{data.duration}</span>}
          >
            <span class="card-badge" data-live>
              🔴 LIVE
            </span>
          </Show>
        </Show>
=======
          setStore((s) => {
            const index = s.queue.list.findIndex(
              (item) =>
                item.id === data.id &&
                item.context?.id === data.context?.id &&
                item.context?.src === data.context?.src,
            );
            if (index !== -1) s.queue.list.splice(index, 1);
          });
        } else {
          setStore((s) => {
            s.actionsMenu = {
              id: data.id,
              title: data.title,
              author: data.author,
              duration: data.duration,
              authorId: data.authorId,
              context: data.context,
              ...(data.albumId ? { albumId: data.albumId } : {}),
            };
          });
        }
      }}
    >
      <span>
        <Show
          when={!isAlbum && store.config.loadImage}
          fallback={data.duration}
        >
          <img
            crossorigin="anonymous"
            onError={handleThumbnailError}
            onLoad={handleThumbnailLoad}
            src={getImage()}
          />
          <p class="duration">{data.duration}</p>
        </Show>
      </span>
      <div class="metadata">
        <p class="title" title={data.title}>
          {data.title}
        </p>
        <div class="avu">
          <p
            class={[
              "author truncate",
              {
                clickable:
                  Boolean(data.authorId) &&
                  !data.removeMode &&
                  !data.mark?.mode(),
              },
            ]}
            onClick={(e) => {
              if (!data.authorId || data.removeMode || data.mark?.mode())
                return;
              e.preventDefault();
              e.stopPropagation();
              if (data.author) {
                setStore((s) => {
                  s.list.name = isTopicAuthor(data.author)
                    ? "Artist - " + stripTopic(data.author)
                    : "";
                });
              }
              void getList(data.authorId, isMusic ? "artist" : "channel");
            }}
          >
            {stripTopic(data.author)}
          </p>
          <Show when={!isAlbum}>
            <p class="viewsXuploaded truncate">{data.subtext}</p>
          </Show>
        </div>
>>>>>>> upstream/main
      </div>

      <div class="card-info">
        <h3 class="card-title">{data.title}</h3>
        <p class="card-meta">
          {data.author?.replace(" - Topic", "")}
          <Show when={data.views}> • {data.views}</Show>
          <Show when={data.uploaded}>
            {" "}
            • {data.uploaded?.replace("Streamed ", "")}
          </Show>
        </p>
      </div>

      {/* Actions */}
      <Show when={data.draggable}>
        <div class="card-handle">
          <i aria-label="Drag" class="ri-draggable"></i>
        </div>
      </Show>
<<<<<<< HEAD

      <Show when={!data.draggable && data.context?.src !== "queue"}>
        <button
          class="card-action"
          aria-label="Plus d'options"
          onclick={(e) => {
            e.preventDefault();
            e.stopPropagation(); // important

            setStore("actionsMenu", {
              id: data.id,
              title: data.title,
              author: data.author,
              duration: data.duration,
              authorId: data.authorId,
            });

            const { albumId } = data;
            if (store.actionsMenu?.albumId)
              setStore("actionsMenu", "albumId", undefined);
            if (albumId) setStore("actionsMenu", "albumId", albumId);
          }}
        >
          <i class="ri-more-2-fill"></i>
        </button>
=======
      <Show when={!data.draggable && !data.inQueue}>
        <i aria-label="More" class="ri-more-2-fill"></i>
>>>>>>> upstream/main
      </Show>
    </a>
  );
}
