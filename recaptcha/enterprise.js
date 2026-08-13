/* reCAPTCHA Enterprise stub - grecaptcha calls return empty token */
(function () { var w = window; w.___grecaptcha_cfg = w.___grecaptcha_cfg || {}; w.grecaptcha = w.grecaptcha || {}; w.grecaptcha.enterprise = w.grecaptcha.enterprise || { ready: function (fn) { setTimeout(fn, 0) }, execute: function (s, k) { return Promise.resolve("") }, render: function (c, p) { return 0 } } })();
