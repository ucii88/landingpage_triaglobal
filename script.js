
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

(() => {
  const header = document.getElementById("site-header");
  const headerInner = document.getElementById("header-inner");
  const menu = document.getElementById("site-menu");

  //  tata letak navigasi responsif (mode sebaris vs menu popover)
  if (header && headerInner && menu) {
    let lastHeaderWidth = 0;

    const updateNavLayout = () => {
      const currentWidth = header.clientWidth;
      const isCurrentlyWide = header.classList.contains("is-wide");

      //  mode mobile
      if (!isCurrentlyWide && currentWidth <= lastHeaderWidth && lastHeaderWidth !== 0) {
        return;
      }
      lastHeaderWidth = currentWidth;

      const wasOpen = menu.matches(":popover-open, .\\:popover-open");

      header.classList.add("is-measuring", "is-wide");
      menu.removeAttribute("popover");

      const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

      if (!fitsInline) {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (wasOpen && typeof menu.showPopover === "function") {
          try {
            menu.showPopover();
          } catch {

          }
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    };

    const observer = new ResizeObserver(() => updateNavLayout());
    observer.observe(header);
    observer.observe(menu);


    menu.addEventListener("click", (event) => {
      const link = event.target.closest("a[href^='#']");
      if (!link) return;
      if (!header.classList.contains("is-wide") && typeof menu.hidePopover === "function") {
        try {
          menu.hidePopover();
        } catch {

        }
      }
    });

    //  menu navigasi aktif  halaman discroll
    const navLinks = Array.from(menu.querySelectorAll("a[href^='#']:not(.btn)"));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    const setActiveLink = (id) => {
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${id}`) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    if (sections.length > 0 && "IntersectionObserver" in window) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveLink(entry.target.id);
            }
          }
        },
        { rootMargin: "-30% 0px -55% 0px" }
      );
      sections.forEach((sec) => sectionObserver.observe(sec));
    }
  }

  //   2 produk unggulan di bagian Hero
  const heroImg = document.getElementById("hero-product-img");
  const heroCaptionLabel = document.getElementById("hero-caption-label");
  const heroCaptionMetric = document.getElementById("hero-caption-metric");
  const heroSwitchButtons = document.querySelectorAll("[data-hero-product]");

  const heroProducts = {
    xmay20: {
      src: "assets/product.PNG",
      alt: "MAYZUM X-MAY20 Spectral Metal Analyzer (XRF)",
      label: "MAYZUM X-MAY20 \u2022 XRF 72 UNSUR (Ca\u2013U)",
      metric: "30 Detik \u2022 1K\u201324K",
    },
    mayb1202k: {
      src: "assets/mayb1202k-kanan.jpeg",
      alt: "MAYZUM MAYB1202K Gold Densimeter",
      label: "MAYZUM MAYB1202K \u2022 GOLD DENSIMETER",
      metric: "\u00b15 Detik \u2022 0,001 g/cm\u00b3",
    },
  };

  if (heroImg && heroCaptionLabel && heroCaptionMetric && heroSwitchButtons.length > 0) {
    heroSwitchButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-hero-product");
        const item = heroProducts[key];
        if (!item) return;

        heroImg.src = item.src;
        heroImg.alt = item.alt;
        heroCaptionLabel.textContent = item.label;
        heroCaptionMetric.textContent = item.metric;

        heroSwitchButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
      });
    });
  }


  const galleryCaption = document.getElementById("mayb-detail-caption");
  document.querySelectorAll("[data-gallery-target]").forEach((thumbBtn) => {
    thumbBtn.addEventListener("click", () => {
      const targetId = thumbBtn.getAttribute("data-gallery-target");
      const targetImg = document.getElementById(targetId);
      const nextSrc = thumbBtn.getAttribute("data-gallery-src");
      const nextAlt = thumbBtn.getAttribute("data-gallery-alt");
      const nextCaption = thumbBtn.getAttribute("data-gallery-caption");
      if (!targetImg || !nextSrc) return;

      targetImg.src = nextSrc;
      if (nextAlt) targetImg.alt = nextAlt;
      if (galleryCaption && nextCaption) galleryCaption.textContent = nextCaption;

      const group = thumbBtn.closest(".product-gallery-thumbs");
      if (group) {
        group.querySelectorAll(".thumb-btn").forEach((b) => {
          const active = b === thumbBtn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
      }
    });
  });

  // Pilih otomatis produk di formulir dari parameter URL (?model=xmay20 / ?model=mayb1202k) atau tombol produk
  const modelSelect = document.getElementById("interested-model");
  if (modelSelect) {
    const urlModelMap = {
      xmay20: "MAYZUM X-MAY20 (Spectral Metal Analyzer - XRF)",
      mayb1202k: "MAYZUM MAYB1202K (Gold Densimeter)",
    };
    const modelParam = new URLSearchParams(window.location.search).get("model");
    if (modelParam && urlModelMap[modelParam]) {
      modelSelect.value = urlModelMap[modelParam];
    }
  }

  document.querySelectorAll("[data-select-model]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!modelSelect) return;
      const targetModel = trigger.getAttribute("data-select-model");
      const hasOption = Array.from(modelSelect.options).some((opt) => opt.value === targetModel);
      if (hasOption) {
        modelSelect.value = targetModel;
      }
    });
  });

  // Validasi dan pengiriman formulir permintaan penawaran
  const form = document.getElementById("quote-form");
  const statusBox = document.getElementById("form-status");

  if (form && statusBox) {
    const fields = [
      {
        input: document.getElementById("full-name"),
        error: document.getElementById("full-name-error"),
        message: "Mohon isi nama lengkap Anda.",
      },
      {
        input: document.getElementById("business-email"),
        error: document.getElementById("business-email-error"),
        message: "Mohon masukkan alamat email bisnis yang valid.",
      },
      {
        input: document.getElementById("phone-number"),
        error: document.getElementById("phone-number-error"),
        message: "Mohon isi nomor WhatsApp atau telepon yang dapat dihubungi.",
      },
      {
        input: document.getElementById("consent"),
        error: document.getElementById("consent-error"),
        message: "Mohon centang persetujuan pengolahan data kontak.",
      },
    ];

    const validateField = ({ input, error, message }) => {
      if (!input || !error) return true;
      const isValid = input.checkValidity();
      if (!isValid) {
        input.setAttribute("aria-invalid", "true");
        error.textContent = message;
      } else {
        input.removeAttribute("aria-invalid");
        error.textContent = "";
      }
      return isValid;
    };

    fields.forEach((field) => {
      if (!field.input) return;
      field.input.addEventListener("blur", () => {
        if (field.input.value || field.input.type === "checkbox") {
          validateField(field);
        }
      });
      field.input.addEventListener("input", () => {
        if (field.input.getAttribute("aria-invalid") === "true") {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      statusBox.hidden = true;
      statusBox.className = "form-status";

      let firstInvalid = null;
      fields.forEach((field) => {
        const ok = validateField(field);
        if (!ok && !firstInvalid) {
          firstInvalid = field.input;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const name = (data.get("full_name") || "").toString().trim();
      const email = (data.get("email") || "").toString().trim();
      const company = (data.get("company") || "").toString().trim();
      const phone = (data.get("phone") || "").toString().trim();
      const appType = (data.get("application_type") || "").toString().trim();
      const model = (data.get("model") || "").toString().trim();
      const notes = (data.get("notes") || "").toString().trim();

      //  template chat WhatsApp
      const waNumber = "6281363486683";
      const messageLines = [
        "*PERMINTAAN PENAWARAN PRODUK — PT. TRIA GLOBAL INDONESIA*",
        "--------------------------------------------------",
        `*Nama Lengkap:* ${name}`,
        `*Email Bisnis:* ${email}`,
        `*Perusahaan/Toko:* ${company || "-"}`,
        `*No. WhatsApp/Telp:* ${phone}`,
        `*Jenis Aplikasi:* ${appType}`,
        `*Produk yang Diminati:* ${model}`,
        `*Catatan Kebutuhan:* ${notes || "-"}`,
        "--------------------------------------------------",
        "Halo Mas Fajar Ramadhan (PT. Tria Global Indonesia), saya ingin meminta informasi penawaran, spesifikasi, atau jadwal demo untuk produk di atas. Terima kasih."
      ];

      const waText = encodeURIComponent(messageLines.join("\n"));
      const waUrl = `https://wa.me/${waNumber}?text=${waText}`;

      statusBox.classList.add("is-success");
      statusBox.textContent = "";
      statusBox.append("Terima kasih, ");
      const strongName = document.createElement("strong");
      strongName.textContent = name;
      statusBox.append(strongName, ". Anda sedang dialihkan ke WhatsApp Mas Fajar Ramadhan (+62 813-6348-6683)...");
      statusBox.append(document.createElement("br"));
      const fallbackNote = document.createElement("small");
      fallbackNote.append("Jika WhatsApp tidak terbuka otomatis, ");
      const fallbackLink = document.createElement("a");
      fallbackLink.href = waUrl;
      fallbackLink.target = "_blank";
      fallbackLink.rel = "noopener noreferrer";
      fallbackLink.style.textDecoration = "underline";
      fallbackLink.style.fontWeight = "700";
      fallbackLink.textContent = "klik di sini untuk membuka WhatsApp";
      fallbackNote.append(fallbackLink, ".");
      statusBox.append(fallbackNote);
      statusBox.hidden = false;

      // Buka WhatsApp di tab baru
      window.open(waUrl, "_blank", "noopener,noreferrer");

      form.reset();
      fields.forEach(({ input, error }) => {
        if (input) input.removeAttribute("aria-invalid");
        if (error) error.textContent = "";
      });
    });
  }
})();

