window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v1.3.1 (ЧАСТЬ 5): АВТООБНОВЛЕНИЯ (OTA / APK ПОВЕРХ) + ФИКС КАРТИНОК assets/img/
// ==========================================
(function() {
  var LOCAL_VERSION_CODE = 1320;
  var LOCAL_VERSION_NAME = "1.3.2";
  var DEFAULT_REPO_SLUG = "YOUR_GITHUB_USER/YOUR_REPO_NAME";

  // ИСПРАВЛЕНО (БАГ 6): banners_v096 теперь сначала проверяет assets/img/<file>, затем assets/<file>, затем ./<file>!
  if (SL.core && SL.core.banners && SL.core.banners.createBgImg) {
    SL.core.banners.createBgImg = function(filename) {
      var img = document.createElement("img");
      img.className = "sl-banner-img";
      img.alt = "";
      img.dataset.file = filename;
      img.dataset.step = "0";
      img.src = "assets/img/" + filename;
      img.onerror = function() {
        var st = Number(this.dataset.step || 0);
        if (st === 0) {
          this.dataset.step = "1";
          this.src = "assets/" + filename;
        } else if (st === 1) {
          this.dataset.step = "2";
          this.src = filename;
        } else {
          this.style.display = "none";
          if (this.parentNode) this.parentNode.classList.remove("has-jpg-bg");
        }
      };
      return img;
    };
  }

  SL.core.updater130 = {
    LOCAL_VERSION_CODE: LOCAL_VERSION_CODE,
    LOCAL_VERSION_NAME: LOCAL_VERSION_NAME,
    statusText: "Установлена v" + LOCAL_VERSION_NAME + " (Build #" + LOCAL_VERSION_CODE + ")",
    lastApkUrl: null,

    getRepoSlug: function() {
      return localStorage.getItem("sl_ota_repo_slug") || DEFAULT_REPO_SLUG;
    },

    setRepoSlug: function(slug) {
      if (!slug || slug.indexOf("/") === -1) {
        SL.ui.toast("Укажите репозиторий в формате username/repo", "danger");
        return;
      }
      localStorage.setItem("sl_ota_repo_slug", slug.trim());
      SL.ui.toast("Репозиторий обновлений сохранён: " + slug.trim(), "gold");
      this.openUpdaterModal();
    },

    notifyAppReady: function() {
      try {
        var capUp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorUpdater;
        if (capUp && typeof capUp.notifyAppReady === "function") capUp.notifyAppReady();
      } catch (e) {}
    },

    checkAndApply: function(silent) {
      var self = this;
      var slug = this.getRepoSlug();
      if (!slug || slug.indexOf("YOUR_GITHUB_USER") !== -1) {
        this.statusText = "Укажите свой GitHub-репозиторий (user/repo) для автонаката.";
        if (!silent) SL.ui.toast(this.statusText, "gold");
        return;
      }
      if (!navigator.onLine) {
        this.statusText = "Офлайн-режим (проверка пропущена).";
        if (!silent) SL.ui.toast(this.statusText, "gold");
        return;
      }
      var manifestUrl = "https://github.com/" + slug + "/releases/latest/download/version.json?t=" + Date.now();
      this.statusText = "Проверка обновлений на GitHub...";
      if (!silent) SL.ui.toast(this.statusText, "gold");

      var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function() { ctrl.abort(); }, 4000) : null;

      fetch(manifestUrl, ctrl ? { signal: ctrl.signal, cache: "no-store" } : { cache: "no-store" })
        .then(function(r) {
          if (timer) clearTimeout(timer);
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function(remote) {
          var applied = Number(localStorage.getItem("sl_applied_ota_code") || LOCAL_VERSION_CODE);
          var cur = Math.max(LOCAL_VERSION_CODE, applied);
          if (Number(remote.versionCode || 0) <= cur) {
            self.statusText = "Актуальная версия v" + LOCAL_VERSION_NAME + " (#" + cur + ")";
            if (!silent) SL.ui.toast(self.statusText, "gold");
            return;
          }
          self.lastApkUrl = remote.apkUrl || null;
          var capUp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorUpdater;
          var needsNative = remote.minNativeCode && Number(remote.minNativeCode) > LOCAL_VERSION_CODE;
          if (!needsNative && capUp && remote.otaUrl) {
            self.statusText = "Загрузка OTA-патча v" + remote.versionName + "...";
            if (!silent) SL.ui.toast(self.statusText, "gold");
            return capUp.download({ url: remote.otaUrl, version: remote.versionName }).then(function(bundle) {
              localStorage.setItem("sl_applied_ota_code", String(remote.versionCode));
              SL.core.state.saveRun();
              return capUp.set(bundle);
            });
          } else {
            self.statusText = "Доступна v" + remote.versionName + "! Скачайте APK поверх без удаления игры.";
            SL.ui.toast(self.statusText, "gold");
            if (!silent) self.openUpdaterModal();
          }
        })
        .catch(function() {
          if (timer) clearTimeout(timer);
          self.statusText = "Сервер обновлений недоступен (офлайн).";
          if (!silent) SL.ui.toast(self.statusText, "danger");
        });
    },

    openUpdaterModal: function() {
      var slug = this.getRepoSlug();
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 🔄 ОБНОВЛЕНИЯ ПРИЛОЖЕНИЯ (OTA / APK) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
          '<div class="card stack" style="gap:6px;font-size:12px;">' +
            '<div>Сборка: <b>v' + LOCAL_VERSION_NAME + ' (#' + LOCAL_VERSION_CODE + ')</b></div>' +
            '<div class="txt-dim">' + this.statusText + '</div>' +
            '<div>GitHub репозиторий (<code>user/repo</code>):</div>' +
            '<input id="inp-ota-repo" type="text" value="' + slug + '" style="width:100%;padding:8px;border-radius:8px;background:#0b1020;color:#fff;border:1px solid #334155;" />' +
            '<div class="grid-2">' +
              '<button class="btn btn-primary" onclick="SL.core.updater130.setRepoSlug(document.getElementById(\'inp-ota-repo\').value)">💾 Сохранить</button>' +
              '<button class="btn btn-gold" onclick="SL.core.updater130.checkAndApply(false)">🔄 Проверить</button>' +
            '</div>' +
            (this.lastApkUrl ? '<a href="' + this.lastApkUrl + '" target="_blank" style="text-decoration:none;"><button class="btn btn-danger" style="width:100%;">⬇ Скачать APK поверх</button></a>' : '') +
          '</div>' +
        '</div>'
      );
    }
  };

  if (SL.ui && SL.ui.openPauseMenu) {
    var origPause130 = SL.ui.openPauseMenu;
    SL.ui.openPauseMenu = function() {
      origPause130.call(this);
      var box = document.getElementById("modal-box");
      if (!box) return;
      var grid = box.querySelector(".pause-grid");
      if (grid && !box.querySelector(".btn-ota-130")) {
        var b = document.createElement("button");
        b.className = "pause-tile pt-gold btn-ota-130";
        b.innerHTML = "🔄 Обновления";
        b.onclick = function() { SL.ui.closeModal(); SL.core.updater130.openUpdaterModal(); };
        grid.appendChild(b);
      }
    };
  }

  if (SL.core && SL.core.state) {
    SL.core.state.VERSION = "1.3.2";
    var origMigFinal = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMigFinal.call(this, raw);
      s.version = "1.3.2";
      return s;
    };
  }

  if (SL.ui && SL.ui.viewTitle) {
    var origTitle130 = SL.ui.viewTitle;
    var verRe = new RegExp("v[01]\\.\\d+\\.\\d+[^<\"]*");
    SL.ui.viewTitle = function() {
      return origTitle130.call(this).replace(
        verRe,
        "v1.3.2 • Баланс 25ч, Лейт-Монархи, Бездна/Пантеон/NG+, Экономика 2.0+ и Автообновления"
      );
    };
  }

  SL.core.updater130.notifyAppReady();
  setTimeout(function() { SL.core.updater130.checkAndApply(true); }, 2500);
})();
