const sharePanel = document.querySelector('[data-page-share]');
const shareLink = sharePanel.querySelector('input');
const shareStatus = sharePanel.querySelector('[role="status"]');
const shareButton = sharePanel.querySelector('[data-native-share]');
const copyButton = sharePanel.querySelector('[data-copy-share]');

const pageShareUrl = new URL(shareLink.value);
function updateShareLink() {
  const section = location.hash;
  pageShareUrl.hash = section && document.getElementById(section.slice(1)) ? section : '';
  shareLink.value = pageShareUrl.href;
}

updateShareLink();
window.addEventListener('hashchange', updateShareLink);

const source = new URL(location.href).searchParams.get('source');
const campaignAttribute = {
  share: 'data-share-campaign',
  facebook: 'data-facebook-campaign',
  youtube: 'data-youtube-campaign',
  'get-indie-apps': 'data-get-indie-apps-campaign',
};
if (Object.hasOwn(campaignAttribute, source)) {
  const attribute = campaignAttribute[source];
  for (const store of document.querySelectorAll(`a[${attribute}]`)) {
    const storeUrl = new URL(store.href);
    storeUrl.searchParams.set('ct', store.getAttribute(attribute));
    store.href = storeUrl.href;
  }
}

if (source === 'share') {
  for (const link of document.querySelectorAll('footer nav a[hreflang], a[data-keep-share]')) {
    const url = new URL(link.href);
    url.searchParams.set('source', 'share');
    link.href = url.href;
  }
}

function selectShareLink() {
  shareLink.focus();
  shareLink.select();
  shareStatus.textContent = sharePanel.dataset.manual;
}

if (typeof navigator.share === 'function') {
  shareButton.hidden = false;
  shareButton.addEventListener('click', async () => {
    shareStatus.textContent = '';
    try {
      await navigator.share({
        title: document.querySelector('h1').textContent,
        url: shareLink.value,
      });
    } catch (error) {
      if (error.name !== 'AbortError') selectShareLink();
    }
  });
}

if (typeof navigator.clipboard?.writeText === 'function') {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareLink.value);
      shareStatus.textContent = sharePanel.dataset.copied;
    } catch {
      selectShareLink();
    }
  });
}
