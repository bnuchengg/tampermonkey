const Utils = {
    __: selector => document.querySelector(selector),
    init() {
        GM_addStyle(GM_getResourceText('myCSS'));
        const meta = document.createElement('meta');
        meta.name = 'viewport';
        meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
        document.head.appendChild(meta);
        window.pageCache = {};
        window.isScrollDown = true;
        window.contextMenu = document.createElement('ul');
        contextMenu.draggable = true;
        contextMenu.ondragend = (event) => contextMenu.style.cssText += `top: ${event.clientY}px`;
        contextMenu.ontouchmove = (event) => {
            event.preventDefault();
            contextMenu.style.cssText += `top: ${event.touches[0].clientY}px`;
        };
        const liCssText = "text-align: center; cursor: pointer; font-size: 48px !important";
        window.liBottom = crNode("li", liCssText, "bottom");
        window.liTop = crNode("li", liCssText, "top");
        window.liRefresh = crNode("li", liCssText, "refresh");
        liRefresh.style.cssText += "font-size: 32px !important";
        contextMenu.appendChild(liBottom);
        contextMenu.appendChild(liRefresh);
        addClass(contextMenu, "contextmenu");
        document.body.append(contextMenu);
        window.countDown = lazyExec(() => hide(contextMenu), 1989.64);
        window.scheduler = new Scheduler(3,4);
        loopExec((function exec() {
            scheduler.run();
            return exec;
        })());
        window.rmList = [];
        loopExec((function exec(){
            if(rmList.length > 0)
                rmList.shift()?.remove();
            return exec;
        })(), 404);
        window.scanned = {};
        window.excludeHosts = /youtube|^x.com|reddit/i;
        window.scrollTimer = null;
        !(excludeHosts.test(host) || /\/$|home/i.test(new URL(document.URL).pathname)) ? autoScroll() : null;
        window.rmSelectors = `div.t_like,#preview,#comment .commentmeta,.advert,.ylh-ad-container,.bottom_con,.blurred,svg[icon-name=subtract-circle],
                              shreddit-comment [slot=commentMeta],[slot=commentAvatar],div.shadow-dialog,svg[icon-name=add-circle],center > small,.sptable_do_not_remove,
                              cbau-trigger,shreddit-comment-tree-ad,[slot=actionRow],[slot=full-post-link],.content blockquote,.newfloat,.ui-list-item .quote,.quote-list,
                              .metadata-snippet-container,yt-badge-supported-renderer,.metadata-snippet-container-one-line,shreddit-ad-post,
                              ytd-watch-next-secondary-results-renderer ytd-continuation-item-renderer,.virtual-list-item .video-wrapper,
                              article div[id][dir=ltr],.user-nickname div`.replace(/\n\s+/g,'');
        window.filterRmSelectors = `.left-content-html p,.reply_message,.postbody strong,.btn-reply-count a,.commentbody,.content-section .post-content p,
                                    .comment-html,#page-body p,.comment-row .comment-content,.sub-content,.pb-content-item,.ui-list-item-content,[slot=comment],.tpc_cont:not(#conttpc),.tpc_content:not(#conttpc),div.case,p.word,
                                    ytd-comment-view-model yt-attributed-string[slot=content],[data-testid=tweetText]`.replace(/\n\s+/g,'');
        window.userSelectors = `.author-name,.user-nickname,.username,.head-name,.ui-list-item-info,
                                .reply-list .user_name,.t.t2 th[rowspan],.tpc_detail.fl`.replace(/\n\s+/g,'');
        window.txtSelectors = `.comment-row .comment-content,.comment-html,.postbody .content,.reply-list .case,.ui-list-item-content,
                               .tpc_content,.tpc_cont`.replace(/\n\s+/g,'');
        window.morecmtSelectors = `.btn-reply-count a,.show-more-lzl,.show-replies-button,button [noun=more_replies],
                                  button span[dir=ltr]`.replace(/\n\s+/g,'');
        window.gapgridSelectors = `.left-comment,.left-content-html,.post-content,.ui-list,.lzl-wrapper,.tucao-container,#page-body,
                                  div#comment,.reply-count-ent,.pb-content-wrap,shreddit-comment-tree > section,
                                  #main,#phpbb > div .content,.lzl-wrapper`.replace(/\n\s+/g,'');
        window.stickynavSelectors = `.sidebar,.maincontent,.list-news,#page-body,#top:not(a),#content,.home-details,.home-page,
                                     .aw-common-list,.box,#nsk-body-left,#main,#left,.w1140,.ui-box,.site-shell`.replace(/\n\s+/g,'');
        window.homePages = /(\/|home|6|index-responsive-new.asp|thread0806.php|f_106.htm|(viewforum|index).php)$/i;
        window.linkSelectors = `.img_l,.imagetitle_left,.boxnew,.post-title,.post-title-only,.ui-list-item a,a[href*="wzapi.jxnews"],
                               a[href^='/htm_mob/'],a[href^='/htm_data/'],.block:nth-child(1) li a[href^='/news'],a[href^='/detail'],
                               .forumbg:not(.announcement) a.topictitle[href^='/t/'],.leftbox a[href^='//news.zhibo8'],a[href^='/article'],
                               a[href^='/new/thread'],a[href^='more-new-v5.asp']`.replace(/\n\s+/g,'');
        window.destSelectors = "main,#page-body,#main,.tzhanbao,#content,.post-details,.detail-page,.ui-box-content";
        window.listSelectors = "ul.list_lylb,ul.ui-list,.forumbg:not(.announcement) ul.topics,.ant-tabs-tabpane";
        window.bottomSelectors = "a.morecomment,#pl_box,#comment-tree";
        window.postFuncMap = { "news.zhibo8.com": `const content = iframe.contentDocument?.querySelector(selector);
                              if(content && content.querySelector("#hotdiv")){
                                content.querySelector(".video_box") ? rmElements(Array.from(content.querySelectorAll(".video_box")), true) : null;
                                iExec("#hotdiv .btn-reply-count a", ele => ele.click(), content);
                                setTimeout(() => content.querySelector("#hotdiv").parentElement.innerHTML =
                                content.querySelector("#hotdiv").innerHTML,3000); }` };
        window.onscroll = onScroll;
        [window.r9aeadS, window.goUid, window.newshowfloat, window.open, window.addAdjustedSnigelUnit].forEach(func => func = emptyFunc);
    },
    lazyExec: (func, timeout = 1000, ...args) => setTimeout(func, timeout, ...args),
    loopExec: (func, timeout = 1000, ...args) => setInterval(func, timeout, ...args),
    rmElement(condition) {
        return ele => {
            if (!condition || !excludeHosts.test(host) && eval(condition))
                ele?.remove();
        };
    },
    rmElements: (arr, instantFlag) => instantFlag ? arr.forEach(ele => ele?.remove()) : insRmList(arr),
    insRmList: arr => arr.filter(ele => !rmList.includes(ele)).forEach(ele => rmList.push(ele)),
    addScanned: (selector, ele) => scanned[selector] ? scanned[selector].push(ele) : scanned[selector] = [ele],
    emptyFunc: () => {},
    show: (ele, type = '') => ele.style.display = type,
    hide: (ele) => ele.style.display = 'none',
    onScroll: () => {
        show(contextMenu, "flex");
        clearTimeout(countDown);
        countDown = lazyExec(() => hide(contextMenu), 1989.64);
    },
    getScroller(){
        const scroller = /tieba/i.test(host) ? __(".styled-scrollbar.deep") : document.body.scrollTopMax > 0 ?
              document.body : document.documentElement;
        scroller.onscroll = onScroll;
        return scroller;
    },
    deduplicateTxt(ele) {
        if(/gapgrid/.test(ele.classList) || ele.querySelector(`${userSelectors},.post.search`) || ele.children.length < 2)
            return;
        addClass(ele, "gapgrid");
        const txtList = [];
        Array.from(ele.children).sort((a,b) => txtLength(a) - txtLength(b))
            .filter(itm => !(/script|style|h\d/i.test(itm.tagName) || itm.querySelector("iframe")))
            .forEach(item => item.getBoundingClientRect().height < 16 || txtList.includes(item.textContent) ? rmElements([item],true) : addItem(item));
        function addItem(itm) {
            if(itm.textContent){
                txtList.push(itm.textContent);
                ele.append(itm);
            }
        }
    },
    mediaDiv(ele) {
        if (/\/search/i.test(document.URL)) {
            appDiv(ele.querySelector("[data-testid=tweetPhoto] img,[data-testid=videoComponent] video,[data-testid='card.wrapper'] img"), "img");
            appDiv(ele.querySelector("[data-testid=tweetText],[data-testid='card.wrapper']"), "text");
        } else if(ele.querySelector("[data-testid=tweetPhoto],[data-testid=videoComponent]") && ele.closest("article")?.children.length > 1){
            while(!ele.querySelector("[data-testid=User-Name]") && ele.querySelector("[data-testid=videoComponent]")) {
                const vid = ele.querySelector("[data-testid=videoComponent]");
                appendCss("height: 360px")(vid);
                Array.from(vid.children).forEach(addClassF("through"));
                vid.onclick = () => vid.querySelector("button")?.click();
                ele.before(vid);
                if(/\/status/i.test(document.URL) && !__("a[href^='https://www.xsaver.io']"))
                    ele.after(crLink(`https://www.xsaver.io/x-downloader/download.php?url=${ document.URL }`, "▶️下载"));
            }
            if(ele.querySelector("[data-testid=User-Name]")){
                const cTweet = ele.querySelector("div[id]");
                cTweet.querySelectorAll("img").forEach(img => {
                    addClass(img.closest("nav"), "through");
                    addClass(img, "through");
                });
                ele.before(cTweet);
            }
            const pDiv = ele.closest("article")?.children[1];
            const nDiv = rpElement(ele, "[data-testid=tweetPhoto] img", (img, div) => {
                img.src = img.src.replace("small","large");
                const newImg = crImg(img,"img");
                newImg.onclick = moveImg;
                div.append(newImg);
            });
            pDiv?.append(nDiv);
            ele?.remove();
        }
        ele.shadowRoot?.querySelector("[data-testid=action-row],rpl-action-bar")?.remove();
        if(!/\/r/i.test(document.URL) && (ele.querySelector("shreddit-player")?.shadowRoot?.querySelector("video")
                                          || ele.querySelector("shreddit-embed")?.shadowRoot?.querySelector("lite-youtube")))
            appendCss("height: 360px")(ele.querySelector("div[slot=post-media-container]"));
        else if(/\/r/i.test(document.URL) && ele.querySelector("shreddit-player")?.shadowRoot?.querySelector("video") && !__("a[href^='https://rapidsave.com']"))
            ele.after(crLink(`https://rapidsave.com/info?url=${ ele.getAttribute("permalink") }`, "▶️下载"));
        else if(/\/r/i.test(document.URL) && ele.querySelector("shreddit-embed")?.shadowRoot?.querySelector("lite-youtube")
                && !__("shreddit-post iframe")){
            ele.append(html2Element(ele.querySelector("shreddit-embed").html));
            rmElements([ele.querySelector("div[slot=post-media-container]")]); }
        if(ele.getAttribute("app-installation-id"))
            rmElements([ele.closest("article")]);
        else if(ele.querySelector("[slot=credit-bar]") && ele.querySelector("[data-testid=subreddit-name]")) {
            const rName = getTxt(ele.querySelector("[data-testid=subreddit-name]"));
            if(filterSubs.test(rName.slice(2)) || filterLinks.test(getTxt(ele.querySelector("[slot=title]"))))
                rmElements([ele.closest("article")]);
            else{
                ele.querySelector(":scope > a")?.prepend(rName + " 🀄 ");
                const content = ele.querySelector("shreddit-post-text-body");
                if(content) {
                    appendCss("overflow-y: hidden")(content);
                    content.onclick = () => ele.querySelector("[slot=title]").click(); }
                ele.querySelector("[slot=credit-bar]")?.remove();
            }
        }
    },
    rpElement(ele, selector, func) {
        const div = document.createElement("div");
        if(ele?.querySelector(selector)){
            iExec(selector, itm => func ? func(itm, div) : div.append(itm), ele);
            ele.after(div);
            ele.remove();
        }
        return div;
    },
    setCurrent(a) {
        const topEle = findParent(a);
        iExec("a.current", ele => {
            ele.classList.remove("current");
            __(".stickynav").append(findParent(ele));
        });
        __(".stickynav").insertBefore(topEle, findPivot());
        addClass(a, "current");
        function findPivot(){
            return Array.from(__(".stickynav").children).filter(itm => itm != topEle)[3];
        }
    },
    findParent: link =>Array.from(__(".stickynav").children).filter(itm => itm.contains(link))[0],
    lazyLoad(ele, target, func) {
        const href = ele.href;
        if (pageCache[href])
            postFunc();
        else if(scheduler.prepend(ele, target)){
            scheduler.maxCache++;
            const timer = loopExec(() => {
                if (pageCache[href]){
                    clearInterval(timer);
                    scheduler.maxCache--;
                    postFunc();
                }
            });
        }

        function postFunc(){
            func(ele);
            if(/cached/.test(ele.classList))
                scheduler.rmCache(ele);
        }
    },
    lazyLoadArray(arr, target, func) {
        arr.forEach(itm => lazyLoad(itm, target, func));
    },
    mergeLink(div) {
        if (div.querySelectorAll("a").length > 1) {
            const img = div.querySelector("a img");
            const parent = div == img.closest("div") ? img.closest("a") : img.closest("div");
            div.prepend(img);
            parent?.remove();
            img.addEventListener("click", (e) => div.querySelector("a").click());
        }
        return div;
    },
    convert2Link(ele) {
        const reactKey = Object.keys(ele).filter(key => /__reactFiber/.test(key))[0];
        let ret = ele[reactKey].return;
        while (!ret.key) {
            ret = ret.return;
        }
        return crLink(`/detail/${ret.key}`, ele.textContent);
    },
    loadContent(link, selector, func) {
        const href = link.href;
        if (pageCache[href] || /loading/.test(link.classList))
            return;
        scheduler.loading(link);
        const iframe = document.createElement("iframe");
        let timeout = 1234;
        iframe.style.cssText = "width: 100%; height: 1px; border: none";
        if (/club.kdslife|news.zhibo8.com/.test(host))
            timeout = 3456;
        iframe.src = href;
        iframe.setAttribute('sandbox', 'allow-same-origin');
        if (/kdslife.com|news.zhibo8.com/.test(host))
            iframe.sandbox.add('allow-scripts');
        iframe.onload = (e) => {
            clearTimeout(timer);
            postLoaded();
        };
        document.body.append(iframe);
        const timer = lazyExec(() => {
            console.log(`${iframe.src} load overtime…`)
            iframe.onload = null;
            postLoaded();
        }, 5000);

        function postLoaded(){
            if (func)
                eval(func);
            lazyExec(() => {
                scheduler.loaded(link);
                let html = nvl(iframe.contentDocument?.querySelector(selector)?.outerHTML, '');
                link.getAttribute("cloneLink") ? decorate() : null;
                scheduler.addCache(link, html);
                iframe.remove();
                function decorate(){
                    const a = cloneLink(link);
                    html = a.outerHTML + html;
                }
            }, timeout);
        }
    },
    cloneLink(link) {
        const a = crLink(link.href);
        a.textContent = link.title;
        addClass(a, "title");
        return a;
    },
    appDiv(ele, type) {
        if(!ele)
            return;
        const container = document.createElement("div");
        container.style.cssText = "max-width: 100px !important; flex-shrink: 0";
        if (/img/i.test(type))
            container.innerHTML = `<img src="${ele.poster || ele.src}" style="width: auto; max-height: 100px"/>
                        <span style="position: absolute; top: 0; right: 20px; font-size: 10px !important">${ele.tagName}</span>`;
        else
            container.textContent = ele?.textContent?.slice(0, 35) + "…";
        ele.closest("article")?.append(container);
        ele.closest("div[aria-labelledby]")?.remove();
    },
    rpAttribute(oldAttr, newAttr) {
        return ele => {
            ele.setAttribute(newAttr, ele.getAttribute(oldAttr));
            ele.removeAttribute(oldAttr);
        }},
    visitLink(ele) {
        const arr = "vLinks";
        const link = ele.href ? ele.href : ele.textContent;
        if (ss.contains(arr, link)){
            addClass(ele, "visited");
            __(".stickynav").append(findParent(ele));
            rfUnreadCnt();
            return true;
        } else
            ele.onclick = () => {
                ss.add(arr, link);
                visitLink(ele);
            };

        function rfUnreadCnt(){
            const unreadCnt = document.querySelectorAll("div.stickynav a:not(.visited)").length;
            if(!__("div.stickynav span.count")){
                const span = crTxt(`${ unreadCnt }`);
                addClass(span, "count");
                __("div.stickynav")?.prepend(span);
            } else
                __("div.stickynav span.count").textContent = `${ unreadCnt }`;
            const toast = __("div.stickynav span.count");
            toggleClass(toast,'big',"small");
            lazyExec(() => toggleClass(toast,'small',"big"));
        }
    },
    addClass: (ele, cls) => ele?.classList.add(cls),
    addClassF(cls) {
        return ele => addClass(ele, cls);
    },
    rmClass: (ele, cls) => ele?.classList.remove(cls),
    toggleClass: (ele, cls1, cls2) => {
        addClass(ele, cls1);
        rmClass(ele, cls2);
    },
    crNode(tagName, cssText, action) {
        const map = {"top": "⏫", "bottom": "⏬", "refresh": "🔄️"};
        const node = document.createElement(tagName);
        node.textContent = map[action];
        node.style.cssText = `${cssText}`;
        node.onclick = () => menuAction(action);
        return node;
    },
    hideTweet(ele) {
        const content = ele.closest("article");
        if (!/processed/.test(ele.classList)) {
            addClass(ele, "processed");
            if (!content.getBoundingClientRect().height)
                return;
            const button = document.createElement("button");
            button.textContent = "显示";
            button.onclick = () => {
                content.style.cssText += "display: flex";
                button.remove();
            };
            content.before(button);
            content.style.cssText += "display: none";
        }
    },
    moveImg(e) {
        const img = e.target;
        if (img.classList.contains("video_play") || img.getBoundingClientRect().height < 150)
            return;
        e.preventDefault();
        e.stopPropagation();
        let firstClick = false;
        if (!img.classList.contains("zoomed")) {
            addClass(img, "zoomed");
            firstClick = true;
        } else
            zoomNext(img);
        lazyExec(scroll2Pos,150, calcScrollPos(img, firstClick));
    },
    calcScrollPos(img, firstClick) {
        const scrollTop = getScroller().scrollTop;
        const fixedHeight = nvl(__(".stickynav")?.getBoundingClientRect().height);
        const rect = img.getBoundingClientRect();
        if (firstClick || rect.bottom <= 0 || rect.top >= window.innerHeight)
            return this.isScrollDown ? scrollTop + rect.top - fixedHeight : scrollTop - (window.innerHeight - rect.bottom);
        return this.isScrollDown ? scrollTop + Math.min(rect.bottom, window.innerHeight) - fixedHeight : scrollTop - Math.min(window.innerHeight - rect.top, window.innerHeight);
    },
    menuAction: action => {
        const handlerMap = {
            "top": () => scroll2Pos(0),
            "bottom": () => scroll2Pos(__(bottomSelectors) ? commentsTop(bottomSelectors) : -1),
            "refresh": () => {
                if(confirm("Refresh the page ?"))
                    window.location.reload();
                scroll2Pos(0);
            },
            "back": () => window.history.back()
        }
        clearInterval(scrollTimer);
        handlerMap[action]();
        function commentsTop(selector){
            return getScroller().scrollTop + nvl(__(selector)?.getBoundingClientRect().top) -
                nvl(__("div.stickynav")?.getBoundingClientRect()?.height) - 10;
        }
    },
    nvl(varName, defaultValue = 0){
        return varName ?? defaultValue;
    },
    truncHref(href) {
        const url = new URL(href);
        return url.pathname + url.hash + url.search;
    },
    getTxt: ele => nvl(ele?.textContent?.trim(), ""),
    truncText(pEle, limit, selector) {
        if (selector)
            iExec(selector, ele => ele.textContent = getTxt(ele).slice(0, limit), pEle);
        else
            pEle.textContent = getTxt(pEle).slice(0, limit);
    },
    txtLength: ele => nvl(getTxt(ele).replace(/\s/g,'').length),
    imgSize: ele => Array.from(ele?.querySelectorAll("img")).filter(img => img.getBoundingClientRect().height >= 150).length,
    iRandom: num => Math.random() < num,
    rpImg(tagName, src, rmSelector) {
        return img => {
            const node = crImg(img, tagName, src);
            if (rmSelector)
                img = img.closest(rmSelector) || img.parentElement;
            img.after(node);
            img.remove();
        }},
    crImg(img, tagName, src) {
        if (/a/i.test(tagName))
            return crLink(img.href, img.textContent, "text-decoration: none");
        else {
            const node = document.createElement(tagName);
            node.src = img.getAttribute(src) || img.src;
            if (/video/i.test(tagName)) {
                node.controls = true;
                node.muted = true;
                appendCss(`max-width: 100%`)(node);
            }
            return node;
        }},
    speedUp(rate){
        return ele => {
            if(ele.shadowRoot?.querySelector("video")?.playbackRate == 1){
                const node = ele.shadowRoot.querySelector("video");
                node.playbackRate = rate;
                node.muted = true;
            }}},
    crLink(href, text, cssText) {
        const link = document.createElement("a");
        link.href = href;
        link.textContent = text;
        cssText ? link.style.cssText = cssText : null;
        return link;
    },
    crTxt(text,cssText) {
        const node = document.createElement("span");
        node.textContent = text;
        if(cssText)
            node.style.cssText = cssText;
        return node;
    },
    countEmoji: ele => ele.querySelectorAll("img[src^='https://abs.twimg.com/emoji']").length || (ele.textContent.replace(/[\s\u200B-\u200D\u2060\uFEFF\uFE0F]/g,'').length - [...ele.textContent.replace(/[\s\u200B-\u200D\u2060\uFEFF\uFE0F]/g,'')].length),
    iCss(actionMap, infiniteFlag) {
        Object.entries(actionMap).forEach(([selector, func]) => {
            if (document.querySelectorAll(selector).length > 0) {
                try {
                    iExec(selector, func);
                } catch (e) {
                    console.error(e);
                }
                if (!infiniteFlag)
                    return;
            }
            const timer = loopExec(() => {
                if (document.querySelectorAll(selector).length > 0) {
                    try {
                        iExec(selector, func);
                    } catch (e) {
                        console.error(e);
                    }
                    if (!infiniteFlag)
                        clearInterval(timer);
                }
            });
        });
    },
    iExec(selector, func, parent = document) {
        Array.from(parent?.querySelectorAll(selector) ?? [])
            .filter(itm => !scanned[selector]?.includes(itm))
            .forEach(typeof func == "string" ? new Function("ele", func) : func);
    },
    appendCss(cssText) {
        return ele => {
            const style = ele?.style || ele?.target?.style;
            style ? style.cssText += cssText : null;
        };
    },
    getURLParam: (href, param) => new URLSearchParams(new URL(href).search).get(param),
    sleep : ms => new Promise(r => setTimeout(r, ms)),
    html2Element(htmlString) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlString, 'text/html');
        return doc.body.firstElementChild;
    },
    resetPos() {
        scroll2Pos(0);
        scroll2Pos(0, "left", __(".stickynav"));
    },
    toggleButton() {
        this.isScrollDown = !this.isScrollDown;
        this.isScrollDown ? contextMenu.replaceChild(liBottom, liTop) : contextMenu.replaceChild(liTop, liBottom);
    },
    zoomNext(img) {
        const imgs = Array.from(document.querySelectorAll("img")).filter(img => img.getBoundingClientRect().height >= 150);
        const index = Number(imgs.map((item, index) => {
            item.setAttribute("data-index", index);
            return item;
        }).filter(item => item == img)[0]?.getAttribute("data-index"));
        const next = this.isScrollDown ? index + 1 : index - 1;
        addClass(imgs[next], "zoomed");
    },
    autoScroll() {
        lazyExec(() => {
            const imgs = Array.from(document.querySelectorAll("img")).filter(img => img.getBoundingClientRect().height >= 150);
            if(imgs.length >= 10){
                imgs.forEach(img => addClass(img, "zoomed"));
                let pos = 0;
                window.scrollTimer = loopExec(() => {
                    pos += 250;
                    scroll2Pos(pos);
                    if(pos >= getScroller().scrollTopMax){
                        clearInterval(scrollTimer);
                        lazyExec(resetPos);
                    }
                }, 1500);
            }
        }, 3000);
    },
    isTouchScreen: () => navigator.maxTouchPoints > 0,
    scroll2Pos(pos, direction = "top", scroller) {
        scroller = scroller ?? getScroller();
        pos == -1 ? pos = direction == "left" ? scroller.scrollLeftMax : scroller.scrollTopMax : null;
        const option = {
            [direction]: pos,
            behavior: "smooth"
        }
        scroller = scroller ?? getScroller();
        scroller.scrollTo(option);
    }
};

const ss = {
    set(key, value) {
        typeof value == "object" ? value = JSON.stringify(value) : null;
        localStorage.setItem(key, value);
    },
    hashSet(key, field, value) {
        const map = this.getJson(key);
        value ? map[field] = value : delete map[field];
        this.set(key, map);
    },
    hashRm: (key, field) => ss.hashSet(key, field, null),
    hashGet: (key, field) => ss.getJson(key)[field],
    add(arr, item) {
        const _arr = this.getArray(arr);
        _arr.length > 10240 ? _arr.splice(0, 1024) : null;
        !_arr.includes(item) ? _arr.push(item) : null;
        this.set(arr, _arr);
    },
    arrayRm: (arr, item) => ss.set(arr, ss.getArray(arr).filter(item => item != item)),
    contains: (arr, item) => ss.getArray(arr).includes(item),
    get(key) {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    },
    getJson(key) {
        !this.get(key) ? this.set(key, {}) : null;
        return this.get(key);
    },
    getArray(key) {
        !this.get(key) ? this.set(key, []) : null;
        return this.get(key);
    },
    size: key => nvl(localStorage.getItem(key)?.length),
    remove: key => localStorage.removeItem(key),
    clear: () => localStorage.clear()
}

class Scheduler {
    constructor(maxRunning,maxCache) {
        this.waitingList = [];
        this.destMap = {};
        this.maxRunning = maxRunning;
        this.maxCache = maxCache;
        this.loadingNum = 0;
        this.cacheNum = 0;
    }

    insert(link, selector, pos){
        if(this.waitingList.filter(e => e!= link && e.href == link.href).length > 0)
        {
            link.remove();
            return false;
        }
        this.remove(link);
        this.destMap[link] = selector;
        if(pos != 0)
            this.waitingList.push(link);
        else
            this.waitingList.unshift(link);
        return true;
    }

    append(link, selector) {
        return this.insert(link, selector);
    }

    prepend(link, selector) {
        return this.insert(link, selector, 0);
    }

    remove(link) {
        const index = this.waitingList.indexOf(link);
        if (index > -1)
            this.waitingList.splice(index, 1);
    }

    loading(link){
        this.remove(link);
        this.loadingNum++;
        addClass(link, "loading");
    }

    loaded(link){
        this.loadingNum--;
        link.classList.remove("loading");
    }

    addCache(link, html){
        pageCache[link.href] = html;
        addClass(link, "cached");
        this.cacheNum++;
    }

    rmCache(link, flag){
        link.classList?.remove("cached");
        if(flag)
            delete pageCache[link.href];
        this.cacheNum--;
    }

    run(){
        while (this.waitingList?.length > 0 && this.loadingNum < this.maxRunning && (this.cacheNum + this.loadingNum) < this.maxCache) {
            const link = this.waitingList.shift();
            const selector = this.destMap[link];
            delete this.destMap[link];
            loadContent(link, selector, postFuncMap[host]);
        }
    }
}

window.Scheduler = Scheduler;
window.ss = ss;
Object.keys(Utils).forEach(key => window[key] = Utils[key]);