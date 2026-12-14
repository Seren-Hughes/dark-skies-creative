window.addEventListener('DOMContentLoaded', () => {
  const constellation = document.getElementById('constellation');
  const dialog = document.getElementById('projectDialog');
  const dialogClose = document.getElementById('dialogClose');
  const dialogPreview = document.getElementById('dialogPreview');
  const dialogTitle = document.getElementById('dialogTitle');
  const dialogDescription = document.getElementById('dialogDescription');
  const dialogServices = document.getElementById('dialogServices');
  const dialogLink = document.getElementById('dialogLink');
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  // Set on pointerdown so clicks know whether they came from touch, mouse or keys.
  let lastPointerType = '';

  // Each project stores both its content and its position in the constellation.
  // x and y are percentages used by the CSS and SVG coordinates
  const projects = [
    {
      title: 'Peter Ward - Journalist & Author',
      shortDescription: 'With bylines in The Atlantic, The Guardian, Wired and GQ, two published books, and media/speaking engagements, his portfolio needed to reflect his professional accomplishments and personal brand.',
      descriptionIntro: "Designed to feel like an independent news publication rather than a conventional author website. Typography-led layouts, a restrained palette and sparing use of red create an editorial identity while keeping the focus on Peter's work.",
      descriptionPlanning: 'Before development began, the direction was explored through wireframes and discussed with Peter. This helped confirm the structure, content hierarchy and overall feel before the site was built, ensuring the finished design matched his expectations.',
      services: 'Visual Identity / Web design / Development',
      initials: '01',
      image: 'assets/images/peter-ward-website-screenshot.webp',
      x: 22,
      y: 24,
      featured: true,
      url: 'https://peterwardwriter.com/'
    },
    {
      title: 'modmixx',
      shortDescription: 'modmixx is a music-sharing platform where creators can upload their tracks, follow each other, and give and receive feedback in a safe, inclusive space. I designed and built the site, including its audio analysis tools.',
      descriptionIntro: 'Built for independent musicians rather than algorithms, modmixx is about connection over competition: upload a track, share it with people who will actually listen, and get thoughtful feedback. Audio tools sit alongside the player — a spectrogram, EQ view, stereo width and loudness visualisers — so creators can look at their sound as closely as they listen to it.',
      descriptionPlanning: 'The design was worked through in wireframes first — profiles, track pages, uploads and comments — and iterated as the platform grew, with the audio tools added as the listening experience took shape.',
      services: 'Visual Identity / Web design / Development',
      initials: '02',
      image: 'assets/images/modmixx-website-screenshot.webp',
      x: 76,
      y: 27,
      url: 'https://modmixx.tech/'
    },
    {
      title: 'Eclipse Protocol',
      shortDescription: 'Eclipse Protocol is an online store for digital game products — credits, downloadable content and full games — with accounts, secure checkout and an admin side for managing products and orders.',
      descriptionIntro: 'The store had to do a lot quietly in the background: product pages, baskets, secure payment, licence delivery and order history, all without getting in the way of the science-fiction world the products belong to. The design keeps the storefront clean and game-like, while the checkout journey stays short and uncluttered.',
      descriptionPlanning: 'User journeys were mapped out in wireframes and user stories before development — browsing, buying, delivery and account management — so the build could follow a clear plan for how customers and administrators would each use the store.',
      services: 'UX / Ecommerce / Development',
      initials: '03',
      image: 'assets/images/eclipse-protocol-website-screenshot.webp',
      x: 39,
      y: 62,
      url: 'https://eclipse-protocol-15d26c9e2a55.herokuapp.com/'
    },
    {
      title: 'Echoes of the Crystal Cave',
      shortDescription: 'Echoes of the Crystal Cave is an interactive musical memory game set in a glowing cave, where you listen to a sequence of tones and play it back to guide a bat on its way.',
      descriptionIntro: 'Part game, part instrument: each crystal in the cave makes its own sound, and the challenge is remembering and repeating the melody as the sequences grow. Sound comes first here — the visuals, glow and pacing are built around listening, echoing the audio work I did for years before moving into web design.',
      descriptionPlanning: 'Gameplay was prototyped and played through as it was built — difficulty, sound sets and responsiveness were tuned by ear and by hand until the cave felt right to explore.',
      services: 'Creative direction / Development / Design',
      initials: '04',
      image: 'assets/images/echoes-of-the-crystal-cave-website-screenshot.webp',
      x: 68,
      y: 58,
      url: 'https://seren-hughes.github.io/crystal-cave/'
    }
  ];

  // Build the HTML shown beside a project star when it is hovered or selected.
  function previewMarkup(project) {
  return `
    <img
      class="project-preview-art"
      src="${project.image}"
      alt="${project.title}"
    >
    <button class="preview-close" type="button" aria-label="Close preview">&times;</button>
    <h3>${project.title}</h3>
    <p>${project.shortDescription}</p>
    <button class="preview-link" type="button">
      View details <span aria-hidden="true">&#8599;</span>
    </button>
  `;
}

  // Draw the constellation lines that connect project stars.
  function renderConnections() {
    // Each pair contains the array indexes of the project stars
    const connections = [
      [0, 2],
      [2, 1],
      [2, 3],
      [1, 3]
    ];

    // SVG elements need their standard namespace when created with JavaScript.
    // https://www.xjavascript.com/blog/creating-svg-graphics-using-javascript/
    const lineLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

    lineLayer.classList.add('constellation-lines');
    lineLayer.setAttribute('viewBox', '0 0 100 100');
    lineLayer.setAttribute('preserveAspectRatio', 'none');
    lineLayer.setAttribute('aria-hidden', 'true');

    connections.forEach(([fromIndex, toIndex]) => {
      // SVG lines use the projects' percentage positions as their endpoints.
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      const from = projects[fromIndex];
      const to = projects[toIndex];

      line.setAttribute('x1', from.x);
      line.setAttribute('y1', from.y);
      line.setAttribute('x2', to.x);
      line.setAttribute('y2', to.y);
      lineLayer.appendChild(line);
    });

    constellation.appendChild(lineLayer);
  }

  // Create the clickable star and preview for every project in the data list.
  function renderProjects() {
    projects.forEach((project, index) => {
      const node = document.createElement('div');
      node.className = 'project-node';
      node.style.setProperty('--star-x', `${project.x}%`);
      node.style.setProperty('--star-y', `${project.y}%`);

      // Edge stars align their preview to the star so it stays inside small viewports.
      if (project.x < 30) node.classList.add('preview-left');
      if (project.x > 70) node.classList.add('preview-right');
      if (project.y > 50) node.classList.add('preview-above');
      if (project.featured) node.setAttribute('data-featured', 'true');

      const previewID = `project-preview-${index}`;

      const star = document.createElement('button');
      star.type = 'button';
      star.className = `project-star${project.featured ? ' featured' : ''}`;
      star.setAttribute('aria-label', `${project.title}: ${project.shortDescription}`);
      star.setAttribute('aria-expanded', 'false');
      star.setAttribute('aria-controls', previewID);
      node.appendChild(star);

      // The preview is created once and revealed by CSS on hover, keyboard focus or selection.
      const preview = document.createElement('div');
      preview.className = 'project-preview';
      preview.id = previewID;
      preview.innerHTML = previewMarkup(project);
      node.appendChild(preview);

      const previewLink = preview.querySelector('.preview-link');
      previewLink.addEventListener('click', () => {
        openProject(project);
        selectProject(null);
      });

      const previewClose = preview.querySelector('.preview-close');
      previewClose.addEventListener('click', () => selectProject(null));

      star.addEventListener('pointerdown', (event) => {
        lastPointerType = event.pointerType;
      });

      star.addEventListener('click', (event) => {
        if (lastPointerType === 'touch') {
          selectProject(node.classList.contains('is-selected') ? null : node);
          return;
        }

        // Desktop mouse clicks intentionally do nothing.
        // Keyboard activation can still open the project details.
        if (event.detail === 0) {
          openProject(project);
        }
      });

      if (!isTouch) {
        // Keep the expanded state accurate for screen readers while the preview shows on hover/focus.
        const setExpanded = (expanded) => star.setAttribute('aria-expanded', String(expanded));
        node.addEventListener('mouseenter', () => setExpanded(true));
        node.addEventListener('mouseleave', () => {
          if (!node.matches(':has(:focus-visible)')) setExpanded(false);
        });
        node.addEventListener('focusin', () => setExpanded(true));
        node.addEventListener('focusout', (event) => {
          if (!node.contains(event.relatedTarget)) setExpanded(false);
        });
      }

      constellation.appendChild(node);
    });
  }

  // Select one preview at a time, or pass null to close any that is open.
  function selectProject(selected) {
    constellation.querySelectorAll('.project-node').forEach((node) => {
      const isSelected = node === selected;
      node.classList.toggle('is-selected', isSelected);
      node.querySelector('.project-star').setAttribute('aria-expanded', String(isSelected));
    });
  }

  // Copy the selected project's data into the dialog, then display it.
  function openProject(project) {
    dialogPreview.innerHTML = `
  <img src="${project.image}" alt="${project.title}">`;
    dialogTitle.textContent = project.title;
    if (project.descriptionIntro) {
      dialogDescription.innerHTML = `
        <p>${project.descriptionIntro}</p>
        <p>${project.descriptionPlanning}</p>
      `;
    } else {
      dialogDescription.textContent = project.description;
    }
    dialogServices.textContent = project.services;
    dialogLink.href = project.url;
    dialog.showModal();
    // Start each project at the top of the modal.
    dialog.scrollTop = 0;
  }

  // Close the native HTML dialog element.
  function closeProject() {
    dialog.close();
  }

  // Close the dialog using its close button or by clicking its backdrop.
  dialogClose.addEventListener('click', closeProject);
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;

    // The modal has empty space inside its border, so only a click outside
    // the dialog's box counts as a backdrop click.
    const box = dialog.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right
      && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) closeProject();
  });

  // Escape provides a keyboard way to hide a selected touch-style preview.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') selectProject(null);
  });

  document.addEventListener('click', (event) => {
    // A tap anywhere outside a project clears any selected touch preview.
    if (!isTouch) return;
    if (event.target.closest('.project-node') || event.target.closest('.project-dialog')) return;
    selectProject(null);
  });

  // Draw the connecting lines first, then place the interactive project nodes above them.
  renderConnections();
  renderProjects();
});