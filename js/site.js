'use strict';

const { logo, seal, hero, about, partners, museums, photoRatios } = window.portfolio;
const view = document.querySelector('#view');
const dialog = document.querySelector('#lightbox');
let photos = [];
let currentPhoto = 0;
let photoTitle = '';
let categoryProducts = [];

const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const image = (src, alt, attributes = '') => src
  ? `<img src="${escape(src)}" alt="${escape(alt)}" ${attributes}>` : '';
const link = (href, label, className = '') =>
  `<a href="#/${href}" class="${className}">${escape(label)}</a>`;
const brand = logo ? image(logo, '博市集 M·ART') : '博市集 M·ART';
document.querySelector('.brand').innerHTML = brand;

function breadcrumbs(items) {
  return `<nav class="crumb" aria-label="当前位置">${link('', '首页')}${items.map(([href, label]) =>
    `<span aria-hidden="true">/</span>${href ? link(href, label) : `<span aria-current="page">${escape(label)}</span>`}`).join('')}</nav>`;
}

function heading(title, subtitle, description = '') {
  return `<div class="heading"><p class="kicker">${escape(subtitle)}</p><h1>${escape(title)}</h1>
    ${description ? `<p class="intro">${escape(description)}</p>` : ''}</div>`;
}

function mosaic(items, renderItem, label, className = '', perRow = 3) {
  const tiles = [];
  for (let start = 0; start < items.length; start += perRow) {
    const group = items.slice(start, start + perRow);
    const ratios = group.map(item => {
      const path = typeof item === 'string' ? item : item.cover;
      const ratio = Number(photoRatios[path]);
      return Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
    });
    const columns = ratios.map(ratio => `minmax(0, ${ratio}fr)`).join(' ');
    const total = ratios.reduce((sum, ratio) => sum + ratio, 0);
    const compactWidth = group.length === perRow ? '' : `width:min(100%, ${Math.round(total * (perRow === 3 ? 430 : 250))}px);`;
    tiles.push(`<div class="mosaic-row" style="${compactWidth}grid-template-columns:${columns}">${group.map((item, offset) => {
      const tile = renderItem(item, start + offset);
      return `<div class="mosaic-cell" style="--photo-ratio:${ratios[offset]}">${tile}</div>`;
    }).join('')}</div>`);
  }
  return `<section class="mosaic ${className}" aria-label="${label}">${tiles.join('')}</section>`;
}

function projectCard(item, parent) {
  return `<a class="tile" href="#/${parent}/${item.id}">
    ${item.cover ? image(item.cover, '', 'loading="lazy"') : '<div class="tile-placeholder" aria-hidden="true"></div>'}<h2 class="tile-label">${escape(item.name)}
    ${item.type ? `<small>${escape(item.type)}</small>` : ''}</h2></a>`;
}

function cards(items, parent) {
  return mosaic(items, item => projectCard(item, parent), '项目图片', 'mosaic-compact', 5);
}

function editorialIndex(items, parent, title, subtitle, description) {
  const columns = [[], [], [], []];
  items.forEach((item, index) => {
    const ratio = photoRatios[item.cover] || 1;
    columns[index % columns.length].push(
      `<div class="editorial-card" style="--photo-ratio:${ratio}">${projectCard(item, parent)}</div>`
    );
  });
  return `<section class="editorial-index" aria-label="${title}">
    ${heading(title, subtitle, description)}
    ${columns.map((column, index) => `<div class="editorial-column editorial-column-${index}">${column.join('')}</div>`).join('')}
    </section>`;
}

function partnerCards() {
  return `<section class="partners" aria-label="合作机构标志">${partners.map(partner => {
    const contents = `${image(partner.logo, '', 'loading="lazy"')}<span>${escape(partner.name)}</span>`;
    if (!partner.museum) return `<div class="partner">${contents}</div>`;
    const path = [partner.museum, partner.series].filter(Boolean).join('/');
    return `<a class="partner" href="#/museums/${path}">${contents}</a>`;
  }).join('')}</section>`;
}

const categories = [
  { id: 'magnets', name: '冰箱贴', match: /冰箱贴/, products: [] },
  { id: 'bags', name: '包包', match: /手提包|托特包|斜挎包|收纳包|拉链包|挂包|小包|手提袋/, products: [] },
  { id: 'accessories', name: '饰品', match: /饰|首饰|手链|手环|挂绳/, products: [] },
  { id: 'fans', name: '扇子', match: /团扇|折扇/, products: [] },
  { id: 'umbrellas', name: '伞具', match: /雨伞|长柄伞|折叠伞|八角伞|油纸伞|显色伞|伞面/, products: [] },
  { id: 'textiles', name: '丝巾与织物', match: /丝巾|方巾|长巾|织物|红妆布艺|领带|桌旗/, products: [] },
  { id: 'stationery', name: '文具', match: /文具|书签|印章|图案卡片|书册/, products: [] },
  { id: 'homeware', name: '杯具与家居', match: /杯|茶具|餐具|花器|香具|靠垫|纸巾盒|摆件/, products: [] },
  { id: 'other', name: '其他作品', products: [] }
];

for (const museum of museums) {
  for (const series of museum.series) {
    for (const product of series.products) {
      const category = categories.find(item => item.match?.test(product.name)) || categories.at(-1);
      category.products.push({
        ...product,
        museum: museum.name,
        series: series.name
      });
    }
  }
}

function productCategories(categoryId) {
  if (!categoryId) {
    const items = categories.filter(item => item.products.length).map(item => ({
      id: item.id, name: item.name, cover: item.products[0].cover
    }));
    return breadcrumbs([['', '产品分类']]) + editorialIndex(items, 'products', '产品分类', 'Product Categories', '从冰箱贴、包包到饰品，按品类浏览博市集的文创作品。');
  }
  const category = categories.find(item => item.id === categoryId);
  const trail = [['products', '产品分类'], ['', category?.name || '分类未找到']];
  if (!category) return breadcrumbs(trail) + heading('分类未找到', 'Product Categories');
  categoryProducts = category.products;
  const pictures = categoryProducts.flatMap((item, workIndex) => item.images.map((src, photoIndex) => ({
    cover: src, name: item.name, museum: item.museum, series: item.series, workIndex, photoIndex
  })));
  return breadcrumbs(trail) + heading(category.name, 'Product Categories')
    + mosaic(pictures, item => `<figure class="category-picture">
      <button class="tile photo" type="button" data-work="${item.workIndex}" data-photo="${item.photoIndex}" aria-label="放大 ${escape(item.name)} · 第 ${item.photoIndex + 1} 张">
      ${image(item.cover, item.name, 'loading="lazy"')}</button><figcaption class="tile-label">${escape(item.name)}
      <small>${escape(item.museum)} · ${escape(item.series)}</small></figcaption></figure>`, '分类作品', 'mosaic-compact', 5);
}

function render() {
  const [section, museumId, seriesId, productId] = location.hash.slice(2).split('/');
  const museum = museums.find(item => item.id === museumId);
  const series = museum?.series.find(item => item.id === seriesId);
  const product = series?.products.find(item => item.id === productId);
  const museumPath = museum ? `museums/${museum.id}` : '';
  const seriesPath = series ? `${museumPath}/${series.id}` : '';
  const trail = [['museums', '馆别项目']];
  if (museum) trail.push([museumPath, museum.name]);
  if (series) trail.push([seriesPath, series.name]);
  if (product) trail.push(['', product.name]);

  categoryProducts = [];
  photos = product?.images ?? [];
  photoTitle = product?.name ?? '';
  if (!section) {
    view.innerHTML = `<section class="showcase" aria-labelledby="home-heading">
      <div class="showcase-copy">
        <div class="showcase-brand">${image(seal, '', 'class="showcase-seal"')}<span lang="en">M·ART</span></div>
        <h1 id="home-heading">博市集</h1>
        <p class="intro">从馆藏故事到日常设计。</p>
        ${link('brand', '认识博市集', 'cta')}
      </div>
      <figure class="showcase-photo">
        ${image(hero, '杭州博物馆江南芳华系列团扇')}
        <figcaption>杭州博物馆 · 江南芳华系列</figcaption>
      </figure>
    </section>`;
  } else if (section === 'brand') {
    view.innerHTML = `<section class="hero"><div class="hero-copy">
      <h1>品牌介绍</h1>
      <p class="intro">博市集 M·ART 创立于 2016 年，专注于博物馆授权文创开发与礼品定制。从馆藏研究、设计到展陈运营，博市集将藏品纹样、器物造型与地方文化转化为日常用品。</p>
      ${link('partners', '查看合作博物馆', 'cta')}
      </div><figure class="hero-media about-media">${image(about, '杭州博物馆釉里红高足造型冰箱贴与包装')}
      <figcaption>杭州博物馆 · 釉里红系列</figcaption></figure></section>`;
  } else if (section === 'partners') {
    view.innerHTML = breadcrumbs([['brand', '品牌介绍'], ['', '合作博物馆']])
      + heading('合作博物馆', 'Museum Partners') + partnerCards()
      + `<div class="browse-actions">${link('museums', '按馆浏览项目', 'cta')}${link('products', '按产品分类浏览', 'cta')}</div>`;
  } else if (section === 'products') {
    view.innerHTML = productCategories(museumId);
  } else if (section !== 'museums' || (museumId && !museum) || (seriesId && !series) || (productId && !product)) {
    view.innerHTML = breadcrumbs([['', '页面未找到']]) + heading('页面未找到', 'M·ART') + link('museums', '返回博物馆', 'cta');
  } else if (product) {
    view.innerHTML = breadcrumbs(trail) + heading(product.name, series.name, product.description)
      + mosaic(photos, (src, index) =>
        `<button class="tile photo" type="button" data-photo="${index}" aria-label="放大第 ${index + 1} 张作品图片">${image(src, product.name, 'loading="lazy"')}</button>`, '作品图片', 'product');
  } else if (series) {
    trail.at(-1)[0] = '';
    view.innerHTML = breadcrumbs(trail) + heading(series.name, museum.name, series.description)
      + mosaic(series.products, item =>
        `<a class="tile" href="#/${seriesPath}/${item.id}">${image(item.cover, '', 'loading="lazy"')}<span class="tile-label">${escape(item.name)}</span></a>`, '系列作品');
  } else if (museum) {
    trail.at(-1)[0] = '';
    view.innerHTML = breadcrumbs(trail) + heading(museum.name, 'Museum Projects', museum.description) + cards(museum.series, museumPath);
  } else {
    trail.at(-1)[0] = '';
    view.innerHTML = breadcrumbs(trail) + editorialIndex(museums, 'museums', '馆别项目', 'Museum Projects', '按合作机构浏览博市集的文创系列。');
  }

  document.querySelectorAll('.masthead nav a').forEach(anchor => {
    if (anchor.getAttribute('href') === `#/${section}`) anchor.setAttribute('aria-current', 'page');
    else anchor.removeAttribute('aria-current');
  });
  document.title = `${view.querySelector('h1').textContent}｜博市集 M·ART`;
  window.scrollTo(0, 0);
}

function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  document.querySelector('#large').src = photos[currentPhoto];
  document.querySelector('#large').alt = `${photoTitle} · 第 ${currentPhoto + 1} 张`;
  document.querySelector('#viewer-title').textContent = photoTitle;
  document.querySelector('#count').textContent = `${currentPhoto + 1} / ${photos.length}`;
  document.querySelector('.viewer-nav').hidden = photos.length < 2;
}
view.addEventListener('click', event => {
  const button = event.target.closest('[data-photo]');
  if (!button) return;
  if (button.hasAttribute('data-work')) {
    const work = categoryProducts[Number(button.dataset.work)];
    if (!work) return;
    photos = work.images;
    photoTitle = work.name;
  }
  showPhoto(Number(button.dataset.photo));
  dialog.showModal();
});
document.querySelector('#close').onclick = () => dialog.close();
document.querySelector('#prev').onclick = () => showPhoto(currentPhoto - 1);
document.querySelector('#next').onclick = () => showPhoto(currentPhoto + 1);
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
});
let transition;
async function changePage() {
  if (dialog.open) dialog.close();
  transition?.cancel();
  if (!view.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    render();
    return;
  }
  const outgoing = view.animate([{opacity: 1}, {opacity: 0}], {
    duration: 105, easing: 'ease-in', fill: 'forwards'
  });
  transition = outgoing;
  try {
    await outgoing.finished;
  } catch {
    return;
  }
  if (transition !== outgoing) return;
  render();
  outgoing.cancel();
  transition = view.animate([{opacity: 0}, {opacity: 1}], {
    duration: 175, easing: 'ease-out'
  });
}
window.addEventListener('hashchange', changePage);
render();
