// Load Popover API polyfill only if native support is missing
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

(() => {
  const header = document.getElementById("site-header");
  const headerInner = document.getElementById("header-inner");
  const menu = document.getElementById("site-menu");

  // Responsive navigation layout measurement (inline vs popover)
  if (header && headerInner && menu) {
    let lastHeaderWidth = 0;

    const updateNavLayout = () => {
      const currentWidth = header.clientWidth;
      const isCurrentlyWide = header.classList.contains("is-wide");

      // While collapsed, only re-measure when the header grows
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
            // Ignore if popover cannot be reopened during resize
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

    // Close mobile popover menu when clicking any anchor link inside it
    menu.addEventListener("click", (event) => {
      const link = event.target.closest("a[href^='#']");
      if (!link) return;
      if (!header.classList.contains("is-wide") && typeof menu.hidePopover === "function") {
        try {
          menu.hidePopover();
        } catch {
          // Ignore if already closed
        }
      }
    });

    // Update active nav link on scroll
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

  // Pre-select product model when clicking a product card CTA
  const modelSelect = document.getElementById("interested-model");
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

  // Accessible Quote Form Validation & Submission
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

      // Format WhatsApp Message Template
      const waNumber = "6281363486683";
      const messageLines = [
        "*PERMINTAAN PENAWARAN XRF — PT. TRIA GLOBAL INDONESIA*",
        "--------------------------------------------------",
        `*Nama Lengkap:* ${name}`,
        `*Email Bisnis:* ${email}`,
        `*Perusahaan/Toko:* ${company || "-"}`,
        `*No. WhatsApp/Telp:* ${phone}`,
        `*Jenis Aplikasi:* ${appType}`,
        `*Model yang Diminati:* ${model}`,
        `*Catatan Kebutuhan:* ${notes || "-"}`,
        "--------------------------------------------------",
        "Halo Mas Fajar Ramadhan (PT. Tria Global Indonesia), saya ingin meminta informasi penawaran dan spesifikasi untuk instrumen di atas. Terima kasih."
      ];

      const waText = encodeURIComponent(messageLines.join("\n"));
      const waUrl = `https://wa.me/${waNumber}?text=${waText}`;

      statusBox.classList.add("is-success");
      statusBox.innerHTML = `Terima kasih, <strong>${name}</strong>. Anda sedang dialihkan ke WhatsApp Mas Fajar Ramadhan (+62 813-6348-6683)...<br><small>Jika WhatsApp tidak terbuka otomatis, <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">klik di sini untuk membuka WhatsApp</a>.</small>`;
      statusBox.hidden = false;

      // Open WhatsApp in a new tab/window
      window.open(waUrl, "_blank", "noopener,noreferrer");

      form.reset();
      fields.forEach(({ input, error }) => {
        if (input) input.removeAttribute("aria-invalid");
        if (error) error.textContent = "";
      });
    });
  }
})();

