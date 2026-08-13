
<html>

<head>
    <!-- Google Tag Manager -->
    <script>
        (function (w, d, s, l, i) {
            w[l] = w[l] || []; w[l].push({
                'gtm.start':
                    new Date().getTime(), event: 'gtm.js'
            }); var f = d.getElementsByTagName(s)[0],
                j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : ''; j.async = true; j.src =
                    'https://www.googletagmanager.com/gtm.js?id=' + i + dl; f.parentNode.insertBefore(j, f);
        })(window, document, 'script', 'dataLayer', 'GTM-NF352ZJM');
    </script>
    <!-- End Google Tag Manager -->
     
    <meta charset="utf-8">

    <title>Go88 Thiên Đường Game bài Đổi Thưởng Lớn Nhất Việt Nam</title>
    <meta name="title" content="Go88 Thiên Đường Game bài Đổi Thưởng Lớn Nhất Việt Nam">
    <meta name="description" content="Play Go88 web chơi game bài đổi thưởng, tiến lên, phỏm, tài xỉu, nổ hũ, xóc đĩa... trực tuyến uy tín nhất hiện nay."> 
    <meta name="keywords" content="go88, go 88, play go88, tải go88">
    <link rel="canonical" href="https://play.go88.sb" />
    
    <link rel="icon" type="image/png" href="favicon.fc3a3.png" />

    <!--http://www.html5rocks.com/en/mobile/mobifying/-->
    <meta name="viewport"
    content="viewport-fit=cover,width=device-width,user-scalable=no,initial-scale=1,minimum-scale=1,maximum-scale=1,minimal-ui=true" />

    <!--https://developer.apple.com/library/safari/documentation/AppleApplications/Reference/SafariHTMLRef/Articles/MetaTags.html-->
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <meta name="format-detection" content="telephone=no">

    <!-- force webkit on 360 -->
    <meta name="renderer" content="webkit" />
    <meta name="force-rendering" content="webkit" />
    <!-- force edge on IE -->
    <meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1" />
    <meta name="msapplication-tap-highlight" content="no">

    <!-- force full screen on some browser -->
    <meta name="full-screen" content="yes" />
    <meta name="x5-fullscreen" content="true" />
    <meta name="360-fullscreen" content="true" />

    <!-- force screen orientation on some browser -->
    <meta name="screen-orientation" content="landscape" />
    <meta name="x5-orientation" content="landscape">

    <!--fix fireball/issues/3568 -->
    <!--<meta name="browsermode" content="application">-->
    <meta name="x5-page-mode" content="app">

    <!--<link rel="apple-touch-icon" href=".png" />-->
    <!--<link rel="apple-touch-icon-precomposed" href=".png" />-->
    
    <link rel="stylesheet" type="text/css" href="style-mobile.0419e.css?v=1" />
    <link rel="apple-touch-icon" href="img/splash.png">

    <script src="https://cdnjs.cloudflare.com/ajax/libs/js-polyfills/0.1.42/polyfill.min.js" charset="utf-8"></script>
    <script type="text/javascript" src="https://unpkg.com/swipe-up@1.2.16/dist/swipe-up.js"></script>
    
    <script
        src="https://www.google.com/recaptcha/enterprise.js?render=6LcRfskaAAAAAPLbAdyH3WCygmXJ4KWietpBc_UA"></script>

</head>

<body>
      <!-- Google Tag Manager (noscript) -->
    <noscript>
        <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NF352ZJM" height="0" width="0"
            style="display:none;visibility:hidden">
        </iframe>
    </noscript>
    <!-- End Google Tag Manager (noscript) -->
    <canvas id="GameCanvas" oncontextmenu="event.preventDefault()" tabindex="0"></canvas>


    <div id="splash">
        <div id="splash-image">
        </div>
        <div class="progress-bar" id="progress-bar">
            <span style="width:0%"></span>
        </div>
        <div class="loading-text" id="loading-text">ĐANG TẢI: 0%</div>
        <!-- <div class="div-low-network">
            <button class="button-low-network" type="button"
                onclick="window.open('https://play.go88.vin/lite', '_self')"></button>
        </div> -->
    </div>
    <div id="mask">
        <h1 id="tip">Vui lòng vuốt lên để thấy toàn màn hình</h1>
        <div id="swipeGif">
          <button id="hideButton">
              <img src="fsc/close_r.png" alt="Close">
          </button>
        </div>
    </div>
    <div id="handImage"></div>
    <div id="div_full_screen" style="width: 100%;height: 100%; visibility:hidden">
        <div id="enterFullscreen" class="enterFullScreen_Portrait"></div>
        <div id="exitFullscreen" class="exitFullScreen_Portrait"></div>
    </div>
    <div id="loadingIcon" class="rotating" style="display: none"></div>

    <!-- <script src="https://cdnjs.cloudflare.com/ajax/libs/howler/2.1.3/howler.min.js" charset="utf-8"></script> -->
    <script src="src/settings.e17fc.js" charset="utf-8"></script>
    <script src="main.c5d6c.js" charset="utf-8"></script>
    <script src="wasm/wasm_exec.js"></script>
    <script src="fsc/cmn.js" charset="utf-8"></script>
    <script type="text/javascript">


        var dkm = "";
        async function init() {
            try{
                if (!WebAssembly.instantiateStreaming) {
                WebAssembly.instantiateStreaming = async (resp, importObject) => {
                    const source = await (await resp).arrayBuffer();
                    return await WebAssembly.instantiate(source, importObject);
                    };
                }
                const go = new Go();
                go.importObject.gojs["syscall/js.finalizeRef"] = _ => 0 
                let  inst;
                WebAssembly.instantiateStreaming(fetch("wasm/main.wasm?t=2"+Date.now()), go.importObject).then(
                    async (result) => {
                        inst = result.instance;
                        go.run(inst);
                    }
                );
            }catch(ex){
                console.log("error v8 engine");
                console.log(ex);
            }
        }
        init();
        
        (function () {
            var splash = document.getElementById('splash');
            splash.style.display = 'block';

            var cocos2d = document.createElement('script');
            cocos2d.async = true;
            cocos2d.src = window._CCSettings.debug ? 'cocos2d-js.js' : 'cocos2d-js-min.a5786.js';

            var engineLoaded = function () {
                // console.log("engineLoaded");
                document.body.removeChild(cocos2d);
                cocos2d.removeEventListener('load', engineLoaded, false);
                window.boot();
            };
            cocos2d.addEventListener('load', engineLoaded, false);
            document.body.appendChild(cocos2d);
        })();


        var canvas = document.getElementById('GameCanvas');
        canvas.ontouchstart = function (e) {
            if (e.touches) e = e.touches[0];
            return false;
        }

        document.getElementById('hideButton').addEventListener('click', function () {
            document.getElementById('mask').style.display = 'none';
        });

        const iosVersion = () => {
            const ua = window.navigator.userAgent;
            const match = ua.match(/Version\/(\d+)/);
            if (match) {
                return Number(match[1]); // e.g., "26"
            }
            return null;
        }

        const version = iosVersion();
        
        if (version && version >= 26 && window.navigator.platform === "iPhone") {
            document.getElementById('mask').classList.add('hidden');

        }


    </script>
</body>

</html>