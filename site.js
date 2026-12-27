(function(){
if(!/^https?:$/.test(location.protocol))return;
var host=location.hostname;
if(host==="localhost"||host==="127.0.0.1"||host==="[::1]")return;
var path=location.pathname.replace(/index\.html$/,"");
var url=location.origin+path;
var c=document.querySelector('link[rel="canonical"]');if(c)c.href=url;
var o=document.querySelector('meta[property="og:url"]');if(o)o.content=url;
})();
