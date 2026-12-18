(function () {
    'use strict';

    function init() {
        var dataEl = document.getElementById('nexmoe-all-posts-data');
        var trigger = document.getElementById('nexmoe-count-articles');
        if (!dataEl || !trigger) {
            return;
        }

        var posts = [];
        try {
            posts = JSON.parse(dataEl.textContent || '[]');
        } catch (err) {
            posts = [];
        }
        if (!Array.isArray(posts)) {
            posts = [];
        }

        var overlay = null;
        var dialog = null;
        var closeBtn = null;
        var lastFocused = null;

        function buildModal() {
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
            var title = document.createElement('h2');
            title.className = 'nexmoe-all-posts-title';
            title.id = 'nexmoe-all-posts-title';
            title.textContent = '全部文章';

            var count = document.createElement('p');
            count.className = 'nexmoe-all-posts-count';
            count.textContent = '共 ' + posts.length + ' 篇';

            headingGroup.appendChild(title);
            headingGroup.appendChild(count);

            closeBtn = document.createElement('button');
            closeBtn.type = 'button';
            closeBtn.className = 'nexmoe-all-posts-close';
            closeBtn.setAttribute('aria-label', '关闭文章列表');
            closeBtn.title = '关闭';
            closeBtn.textContent = '×';
            closeBtn.addEventListener('click', closeModal);

            head.appendChild(headingGroup);
            head.appendChild(closeBtn);
            dialog.appendChild(head);

            if (posts.length) {
                var list = document.createElement('ul');
                list.className = 'nexmoe-all-posts-list';

                posts.forEach(function (post) {
                    var item = document.createElement('li');
                    item.className = 'nexmoe-all-posts-item';

                    var link = document.createElement('a');
                    link.className = 'nexmoe-all-posts-link';
                    link.href = post.url || '#';

                    var linkTitle = document.createElement('span');
                    linkTitle.className = 'nexmoe-all-posts-link-title';
                    linkTitle.textContent = post.title || '未命名文章';

                    var linkDate = document.createElement('span');
                    linkDate.className = 'nexmoe-all-posts-link-date';
                    linkDate.textContent = post.date || '';

                    link.appendChild(linkTitle);
                    link.appendChild(linkDate);
                    item.appendChild(link);
                    list.appendChild(item);
                });

                dialog.appendChild(list);
            } else {
                var empty = document.createElement('p');
                empty.className = 'nexmoe-all-posts-empty';
                empty.textContent = '还没有发布文章。';
                dialog.appendChild(empty);
            }

            overlay.appendChild(dialog);
            overlay.addEventListener('click', function (ev) {
                if (ev.target === overlay) {
                    closeModal();
                }
            });
            document.body.appendChild(overlay);
        }

        function openModal() {
            if (!overlay) {
                buildModal();
            }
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

        trigger.addEventListener('click', openModal);
        trigger.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
                ev.preventDefault();
                openModal();
            }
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
