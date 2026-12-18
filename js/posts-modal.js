(function () {
    'use strict';

    function readJson(id) {
        var el = document.getElementById(id);
        if (!el) {
            return [];
        }
        try {
            var data = JSON.parse(el.textContent || '[]');
            return Array.isArray(data) ? data : [];
        } catch (err) {
            return [];
        }
    }

    function init() {
        var configs = [
            {
                trigger: document.getElementById('nexmoe-count-articles'),
                dataId: 'nexmoe-all-posts-data',
                title: '全部文章',
                countLabel: function (n) { return '共 ' + n + ' 篇'; },
                emptyText: '还没有发布文章。',
                closeLabel: '关闭文章列表'
            },
            {
                trigger: document.getElementById('nexmoe-count-tags'),
                dataId: 'nexmoe-all-tags-data',
                title: '全部标签',
                countLabel: function (n) { return '共 ' + n + ' 个标签'; },
                emptyText: '还没有标签。',
                closeLabel: '关闭标签列表'
            },
            {
                trigger: document.getElementById('nexmoe-count-categories'),
                dataId: 'nexmoe-all-categories-data',
                title: '全部分类',
                countLabel: function (n) { return '共 ' + n + ' 个分类'; },
                emptyText: '还没有分类。',
                closeLabel: '关闭分类列表'
            }
        ].filter(function (config) {
            return config.trigger;
        });

        if (!configs.length) {
            return;
        }

        configs.forEach(function (config) {
            config.items = readJson(config.dataId);
        });

        var overlay = null;
        var dialog = null;
        var titleEl = null;
        var countEl = null;
        var closeBtn = null;
        var lastFocused = null;

        function ensureModal() {
            overlay = document.createElement('div');
            overlay.className = 'nexmoe-all-posts-overlay';
            overlay.hidden = true;

            dialog = document.createElement('div');
            dialog.className = 'nexmoe-all-posts-dialog';
            dialog.setAttribute('role', 'dialog');
            dialog.setAttribute('aria-modal', 'true');
            dialog.setAttribute('aria-labelledby', 'nexmoe-all-posts-title');

            var head = document.createElement('div');
            head.className = 'nexmoe-all-posts-head';

            var headingGroup = document.createElement('div');
            titleEl = document.createElement('h2');
            titleEl.className = 'nexmoe-all-posts-title';
            titleEl.id = 'nexmoe-all-posts-title';

            countEl = document.createElement('p');
            countEl.className = 'nexmoe-all-posts-count';

            headingGroup.appendChild(titleEl);
            headingGroup.appendChild(countEl);

            closeBtn = document.createElement('button');
            closeBtn.type = 'button';
            closeBtn.className = 'nexmoe-all-posts-close';
            closeBtn.title = '关闭';
            closeBtn.textContent = '×';
            closeBtn.addEventListener('click', closeModal);

            head.appendChild(headingGroup);
            head.appendChild(closeBtn);
            dialog.appendChild(head);

            overlay.appendChild(dialog);
            overlay.addEventListener('click', function (ev) {
                if (ev.target === overlay) {
                    closeModal();
                }
            });
            document.body.appendChild(overlay);
        }

        function render(config) {
            titleEl.textContent = config.title;
            countEl.textContent = config.countLabel(config.items.length);
            closeBtn.setAttribute('aria-label', config.closeLabel);

            var oldContent = dialog.querySelector('.nexmoe-all-posts-list, .nexmoe-all-posts-empty');
            if (oldContent) {
                oldContent.parentNode.removeChild(oldContent);
            }

            if (!config.items.length) {
                var empty = document.createElement('p');
                empty.className = 'nexmoe-all-posts-empty';
                empty.textContent = config.emptyText;
                dialog.appendChild(empty);
                return;
            }

            var list = document.createElement('ul');
            list.className = 'nexmoe-all-posts-list';

            config.items.forEach(function (item) {
                var listItem = document.createElement('li');
                listItem.className = 'nexmoe-all-posts-item';

                var link = document.createElement('a');
                link.className = 'nexmoe-all-posts-link';
                link.href = item.url || '#';

                var linkTitle = document.createElement('span');
                linkTitle.className = 'nexmoe-all-posts-link-title';
                linkTitle.textContent = item.name || item.title || '未命名';

                var linkMeta = document.createElement('span');
                linkMeta.className = 'nexmoe-all-posts-link-date';
                linkMeta.textContent = item.date || (item.count !== undefined ? item.count + ' 篇' : '');

                link.appendChild(linkTitle);
                link.appendChild(linkMeta);
                listItem.appendChild(link);
                list.appendChild(listItem);
            });

            dialog.appendChild(list);
        }

        function openModal(config) {
            if (!overlay) {
                ensureModal();
            }
            render(config);
            lastFocused = document.activeElement;
            overlay.hidden = false;
            document.body.classList.add('nexmoe-all-posts-locked');
            closeBtn.focus();
        }

        function closeModal() {
            if (!overlay || overlay.hidden) {
                return;
            }
            overlay.hidden = true;
            document.body.classList.remove('nexmoe-all-posts-locked');
            if (lastFocused && typeof lastFocused.focus === 'function') {
                lastFocused.focus();
            }
        }

        configs.forEach(function (config) {
            config.trigger.addEventListener('click', function () {
                openModal(config);
            });
            config.trigger.addEventListener('keydown', function (ev) {
                if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
                    ev.preventDefault();
                    openModal(config);
                }
            });
        });

        document.addEventListener('keydown', function (ev) {
            if (ev.key === 'Escape' || ev.key === 'Esc') {
                closeModal();
                return;
            }
            if (ev.key !== 'Tab' || !overlay || overlay.hidden) {
                return;
            }

            var focusable = dialog.querySelectorAll('a[href], button:not([disabled])');
            if (!focusable.length) {
                return;
            }

            var first = focusable[0];
            var last = focusable[focusable.length - 1];

            if (ev.shiftKey && document.activeElement === first) {
                ev.preventDefault();
                last.focus();
            } else if (!ev.shiftKey && document.activeElement === last) {
                ev.preventDefault();
                first.focus();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
