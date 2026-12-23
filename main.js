const audio = document.getElementById('bgm');
audio.play().catch(() => {
  const start = () => {
    audio.muted = false;
    audio.play().catch(() => {});
  };
  document.addEventListener('pointerdown', start, { once: true });
  document.addEventListener('keydown', start, { once: true });
});




async function getRandomCommonsImage() {
  const endpoint = 'https://' + 'commons.wikimedia.org' + '/w/api.php';
  
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'random',
    grnnamespace: '6',
    grnlimit: '1',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata|mediatype',
    iiurlwidth: '800',
    uselang: 'en',
    _: Date.now()
  });

  try {
    const response = await fetch(`${endpoint}?${params.toString()}`);
    const data = await response.json();

    if (!data.query || !data.query.pages) {
      throw new Error('no file found');
    }

    const pages = data.query.pages;
    const pageId = Object.keys(pages)[0];
    const page = pages[pageId];
    const info = page.imageinfo[0];

    if (info.mediatype !== 'BITMAP' && info.mediatype !== 'DRAWING') {
      return getRandomCommonsImage();
    }

    const meta = info.extmetadata || {};

    const stripHtml = (html) => {
      if (!html) return '';
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return doc.body.textContent.trim();
    };

    return {
      title: page.title.replace(/^File:/, ''),
      imageUrl: info.thumburl || info.url,
      fullUrl: info.url,
      pageUrl: info.descriptionurl,
      description: stripHtml(meta.ImageDescription?.value) || 'No description available',
      author: stripHtml(meta.Artist?.value) || 'Unknown author',
      license: meta.LicenseShortName?.value || 'Unknown license'
    };
  } catch (error) {
    console.error('error ', error);
    return null;
  }
}

var img = document.getElementById("image");
var desc = document.getElementById("desc");
var box = document.getElementById("boxwow");

function truncateText(text, maxLength) {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength) + '...';
}

function cycleImage() {
setTimeout(() => {
    getRandomCommonsImage().then(data => {
    console.log(data);

    img.onload = () => {
        box.style.opacity = 1;

        setTimeout(cycleImage, 5000);
    };

    img.onerror = () => {
        setTimeout(cycleImage, 1000);
    };

    img.src = data.fullUrl;
    setTimeout(() => {
        desc.textContent = truncateText(data.description, 500);
    }, 100);
    }).catch(err => {
    console.error("error:", err);
    setTimeout(cycleImage, 2000);
    });
    box.style.opacity = 0;

}, 500);
}


setTimeout(() => {
    cycleImage();
}, 2000);