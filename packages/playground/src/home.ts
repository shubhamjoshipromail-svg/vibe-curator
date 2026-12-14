/**
 * The home screen: your saved projects and the gallery of scenes to remix.
 * It carries over the original studio's Explore: shelves decided by what a
 * project is, one optional folder, automatic tags, and search.
 */
import { GALLERY, type GalleryItem } from './gallery';
import { SHELVES, filterProjects, library, shelfOf, uniqueName, newId, type Project } from './library';
import { button, downloadBlob, el } from './ui';

export interface HomeActions {
  openProject(project: Project, play: boolean): void;
  openGallery(item: GalleryItem, play: boolean): void;
  chooseFile(): void;
  useSample(): void;
  useBuiltin(ref: string): void;
  /** Make a picture from a description, with the person's own key. */
  describePicture(): void;
  /** Have a whole living scene written as code, with the person's own key. */
  describeScene(text?: string): void;
  galleryThumb(item: GalleryItem): Promise<string>;
  /** Present when a scene is already open in the editor. */
  backToEditor?: () => void;
}

export interface Home { refresh(): Promise<void>; show(tab?: 'projects' | 'gallery'): void }

export function createHome(host: HTMLElement, getActions: () => HomeActions): Home {
  let tab: 'projects' | 'gallery' = 'gallery';
  let query = '';
  let folder: string | undefined;
  let projects: Project[] = [];
  let problem = '';
  const thumbs = new Map<string, string>();

  const card = (thumb: string | Promise<string>, title: string, lines: Node[], actions: Node[]) => {
    const img = el('img', { alt: '', class: 'card-thumb' });
    if (typeof thumb === 'string') img.src = thumb;
    else void thumb.then((url) => { img.src = url; }).catch(() => { /* the card still works without a picture */ });
    return el('article', { class: 'card' }, [img, el('h3', { textContent: title }), ...lines, el('div', { class: 'card-actions' }, actions)]);
  };

  function projectCard(p: Project): HTMLElement {
    const a = getActions();
    const extra = el('div', { class: 'card-extra' });
    const ask = (label: string, value: string, done: (v: string) => Promise<void>) => {
      const input = el('input', { type: 'text', value });
      input.setAttribute('aria-label', label);
      const go = async () => { await done(input.value.trim()); await refresh(); };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') void go(); if (e.key === 'Escape') extra.replaceChildren(); });
      extra.replaceChildren(el('span', { class: 'sub', textContent: label }), input, button('OK', () => void go()), button('Cancel', () => extra.replaceChildren()));
      input.focus();
    };
    const save = (next: Project) => library.put({ ...next, updatedAt: Date.now() });
    return card(p.thumb, p.name, [
      el('p', { class: 'tags', textContent: [p.folder ? `in ${p.folder}` : '', ...p.tags].filter(Boolean).join(' · ') }),
      extra,
    ], [
      button('Open', () => a.openProject(p, false), 'primary'),
      button('Play', () => a.openProject(p, true)),
      button('Rename', () => ask('New name', p.name, async (v) => { if (v) await save({ ...p, name: v }); })),
      button('Folder', () => ask('Folder name (empty for none)', p.folder ?? '', async (v) => { await save({ ...p, folder: v || undefined }); })),
      button('Copy', async () => {
        await library.put({ ...structuredClone(p), id: newId(), name: uniqueName(p.name, projects.map((x) => x.name)), createdAt: Date.now(), updatedAt: Date.now() });
        await refresh();
      }),
      button('Scene file', () => downloadBlob(new Blob([JSON.stringify(p.bundle)], { type: 'application/json' }), `${p.name}.vibe.json`)),
      button('Delete', () => {
        extra.replaceChildren(el('span', { class: 'sub', textContent: `Delete "${p.name}" from this browser? This cannot be undone.` }),
          button('Delete it', async () => { await library.remove(p.id); await refresh(); }), button('Keep', () => extra.replaceChildren()));
      }),
    ]);
  }

  function galleryCard(item: GalleryItem): HTMLElement {
    const a = getActions();
    const thumb = thumbs.get(item.id) ?? a.galleryThumb(item).then((url) => { thumbs.set(item.id, url); return url; });
    return card(thumb, item.name, [el('p', { class: 'sub', textContent: item.prompt ? `Drawn from: “${item.prompt}”` : item.description })], [
      button('Open and remix', () => a.openGallery(item, false), 'primary'),
      button('Play', () => a.openGallery(item, true)),
    ]);
  }

  function draw() {
    const a = getActions();
    const tabs = el('div', { class: 'tabs' }, [
      button('Gallery', () => { tab = 'gallery'; draw(); }, tab === 'gallery' ? 'tab active' : 'tab'),
      button(`Your projects${projects.length ? ` (${projects.length})` : ''}`, () => { tab = 'projects'; draw(); }, tab === 'projects' ? 'tab active' : 'tab'),
    ]);
    const ask = el('textarea', { rows: 2, class: 'ask-text', placeholder: 'A cat asleep on a windowsill while it rains on the city outside' });
    ask.setAttribute('aria-label', 'Describe a scene');
    const draw_ = () => a.describeScene(ask.value);
    ask.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); draw_(); } });
    const hero = el('section', { class: 'hero' }, [
      el('div', { class: 'ask' }, [ask, button('Draw it', draw_, 'primary')]),
      el('ol', { class: 'steps' }, [
        el('li', {}, [el('strong', { textContent: 'Describe it. ' }), 'Your own AI writes the picture as code: your coding agent for free, or a key of your own.']),
        el('li', {}, [el('strong', { textContent: 'Watch it get it right. ' }), 'It is shown its own frames and fixes what it sees. Then change anything, in words or with sliders.']),
        el('li', {}, [el('strong', { textContent: 'Live with it. ' }), 'One press makes it your new tab. Or save a page, a GIF or a video.']),
      ]),
    ]);
    const start = el('div', { class: 'start' }, [
      el('span', { class: 'sub', textContent: 'Or bring a picture or clip to life' }),
      button('A file', () => a.chooseFile()),
      button('The sample photo', () => a.useSample()),
      button('Describe a picture…', () => a.describePicture()),
      ...(a.backToEditor ? [button('Back to the editor', a.backToEditor, 'primary')] : []),
    ]);
    const body = el('div', { class: 'home-body' });
    if (tab === 'gallery') {
      body.append(el('p', { class: 'sub', textContent: 'Every scene here is running live. The ones marked "Drawn from" were written by a model from that one sentence and are shown exactly as they came out. Open one to change anything about it.' }),
        el('div', { class: 'cards' }, GALLERY.map(galleryCard)));
    } else {
      const folders = [...new Set(projects.map((p) => p.folder).filter((f): f is string => Boolean(f)))].sort();
      const search = el('input', { type: 'search', placeholder: 'Search by name or tag', value: query });
      search.setAttribute('aria-label', 'Search projects');
      search.addEventListener('input', () => { query = search.value; drawList(); });
      const folderPick = el('select', {}, [
        el('option', { value: '', textContent: 'All folders', selected: folder === undefined }),
        ...folders.map((f) => el('option', { value: f, textContent: f, selected: f === folder })),
      ]);
      folderPick.setAttribute('aria-label', 'Folder');
      folderPick.addEventListener('change', () => { folder = folderPick.value || undefined; drawList(); });
      const list = el('div', {});
      const drawList = () => {
        const shown = filterProjects(projects, { query, folder });
        if (problem) { list.replaceChildren(el('p', { class: 'notice', textContent: problem })); return; }
        if (!projects.length) { list.replaceChildren(el('p', { class: 'sub', textContent: 'Nothing saved yet. Open a gallery scene or start from a file, then press Save in the editor. Projects stay in this browser on this device.' })); return; }
        if (!shown.length) { list.replaceChildren(el('p', { class: 'sub', textContent: 'No project matches that search.' })); return; }
        list.replaceChildren(...SHELVES.flatMap((shelf) => {
          const onShelf = shown.filter((p) => shelfOf(p.bundle) === shelf);
          return onShelf.length ? [el('h2', { textContent: shelf }), el('div', { class: 'cards' }, onShelf.map(projectCard))] : [];
        }));
      };
      drawList();
      body.append(el('div', { class: 'filters' }, [search, folderPick]), list);
    }
    host.replaceChildren(
      el('header', { class: 'home-head' }, [
        el('p', { class: 'brand', textContent: 'Vibe Curator' }),
        el('h1', { textContent: 'Describe a scene. Your own AI draws it, live.' }),
        el('p', { class: 'sub', textContent: 'Living pictures drawn entirely by code, for your new tab. Free and open source. Everything runs and stays on this device.' }),
      ]),
      hero, start, tabs, body,
    );
  }

  async function refresh() {
    try { projects = await library.all(); problem = ''; }
    catch (err) { projects = []; problem = err instanceof Error ? err.message : String(err); }
    draw();
  }

  return { refresh, show(next) { if (next) tab = next; draw(); } };
}
