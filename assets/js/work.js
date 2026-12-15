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
      title: 'Peter Ward | Journalist & Author',
      shortDescription: 'With bylines in The Atlantic, The Guardian, WIRED and GQ, two published books and regular media and speaking engagements, Peter needed a portfolio that reflected the breadth of his work and established professional profile.',
      descriptionIntro: 'I chose an editorial direction inspired by news publications, rather than the conventional approach to author websites. The typography-led layouts, restrained colour palette and touches of red were all considered choices, designed to give Peter a recognisable visual identity while keeping the focus on his writing and wider work.',
      descriptionPlanning: 'The design was developed through wireframes, exploring how best to organise and present his work before moving into development. Every element was considered in relation to the overall identity, from the page structure to the typography and finer visual details.',
      services: 'Visual Identity / Web design / Development',
      initials: '01',
      image: 'assets/images/peter-ward-website-screenshot.webp',
      x: 22,
      y: 24,
      featured: true,
      url: 'https://peterwardwriter.com/'
    },
    {
      title: 'modmixx | Music Community Platform',
      shortDescription: "An independent music-sharing platform I'm designing and building from the ground up. Modmixx brings together music sharing, creative feedback and interactive audio tools, with a focus on building a more supportive space for independent musicians.",
      descriptionIntro: "modmixx is an ongoing project of my own, built around a simple idea: music deserves to be heard by people, not just fed to algorithms. The platform gives independent musicians a place to share their work, discover other creators and exchange feedback in a supportive environment, with particular consideration for people who are often under-represented in music production and beat-making.",
      descriptionPlanning: "I developed the visual identity from scratch, including the logo, colour palette and interface design. The platform itself is built around custom functionality, from its audio player and interactive analysis tools to user profiles, track uploads and a dedicated content management system.",
      descriptionExtra: "I've also integrated API-based content moderation and built an administration dashboard to help manage the platform and support a safe, constructive community as it grows.",
      descriptionExtra2: 'Currently in active development, modmixx is approaching its first beta testing phase.',
      services: 'Brand identity / UI & UX design / Web application development',
      initials: '02',
      image: 'assets/images/modmixx-website-screenshot.webp',
      x: 76,
      y: 27,
      url: 'https://modmixx.tech/'
    },
    {
      title: 'Eclipse Protocol | E-commerce Concept',
      shortDescription: 'A fictional digital games storefront, designed and built as an e-commerce concept. The project explores the customer journey, from browsing digital products and managing a basket through to checkout and order management.',
      descriptionIntro: 'A fictional digital games storefront, designed and built as an e-commerce concept. The project explores the customer journey, from browsing digital products and managing a basket through to checkout and order management.',
      descriptionPlanning: 'Set within a science-fiction gaming world, Eclipse Protocol sells digital game credits, downloadable content and full games. The challenge was to create a storefront that felt connected to its subject matter while keeping the shopping experience straightforward.',
      descriptionExtra: 'I designed the user experience around the full buying journey, including product discovery, account management, basket and checkout. Behind the storefront, the project also includes product and order management, with functionality for handling digital purchases and licence delivery.',
      descriptionExtra2: 'Wireframes and user stories helped map out the different journeys before development, covering both the customer-facing store and its administration.',
      services: 'UX design / E-commerce / Development',
      initials: '03',
      image: 'assets/images/eclipse-protocol-website-screenshot.webp',
      x: 39,
      y: 62,
      url: 'https://eclipse-protocol-15d26c9e2a55.herokuapp.com/'
    },
    {
      title: 'Echoes of the Crystal Cave | Interactive Music Game',
      shortDescription: 'An interactive musical memory game where players listen to sequences of notes and repeat them to guide a little bat through a glowing crystal cave. A playful exploration of sound, memory and interaction.',
      descriptionIntro: 'Part memory game, part musical playground. Each crystal produces its own tone, and players must listen carefully and repeat increasingly complex sequences to help the bat find its way through the cave.',
      descriptionPlanning: 'Sound was the starting point for this project, with the visuals and interactions built around the listening experience. I created the visual assets using Photoshop and Tiled, developing the cave environment, crystals and characters to give the game its own look and atmosphere.',
      descriptionExtra: "The game is an ongoing creative project, which I'd like to develop further into a simple music learning platform, with MIDI functionality and more opportunities to explore sound through play.",
      services: 'Creative direction / Visual design / Interactive development',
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
      loading="lazy"
      decoding="async"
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
          const selected = !node.classList.contains('is-selected');
          selectProject(selected ? node : null);
          if (selected) fitPreview(preview);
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
        node.addEventListener('mouseenter', () => {
          setExpanded(true);
          fitPreview(preview);
        });
        node.addEventListener('mouseleave', () => {
          if (!node.matches(':has(:focus-visible)')) setExpanded(false);
        });
        node.addEventListener('focusin', () => {
          setExpanded(true);
          fitPreview(preview);
        });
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

  // Nudge a preview back inside the viewport when its star sits near an edge,
  // so no text is lost below the fold in short windows. The settled position is
  // derived by removing the current transform, so repeat calls stay stable.
  function fitPreview(preview) {
    const rect = preview.getBoundingClientRect();
    const matrix = /matrix\(([^)]+)\)/.exec(getComputedStyle(preview).transform);
    const currentY = matrix ? parseFloat(matrix[1].split(',')[5]) || 0 : 0;
    const settledTop = rect.top - currentY;
    const settledBottom = rect.bottom - currentY;
    const margin = 12;
    if (settledBottom > window.innerHeight - margin) {
      preview.style.setProperty('--preview-shift', `${window.innerHeight - margin - settledBottom}px`);
    } else if (settledTop < margin) {
      preview.style.setProperty('--preview-shift', `${margin - settledTop}px`);
    } else {
      preview.style.removeProperty('--preview-shift');
    }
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
        ${project.descriptionExtra ? `<p>${project.descriptionExtra}</p>` : ''}
        ${project.descriptionExtra2 ? `<p>${project.descriptionExtra2}</p>` : ''}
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