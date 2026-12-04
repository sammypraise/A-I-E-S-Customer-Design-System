function docCopy(b){var t=b.closest('.doc-code').querySelector('code').textContent;var done=function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy'},1500)};
 if(navigator.clipboard){navigator.clipboard.writeText(t).then(done,function(){fallback()})}else fallback();
 function fallback(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){}a.remove()}}
function docTheme(b){var t=b.getAttribute('data-t'),p=b.getAttribute('data-p');document.body.setAttribute('data-theme',t);document.body.setAttribute('data-palette',p);document.querySelectorAll('.doc-theme button').forEach(function(x){x.classList.toggle('is-on',x.getAttribute('data-t')===t&&x.getAttribute('data-p')===p)});try{localStorage.setItem('aiesDocTheme',t+'|'+p)}catch(e){}}
function docFilter(q){q=(q||'').trim().toLowerCase();document.querySelectorAll('.doc-comp').forEach(function(a){a.classList.toggle('doc-hide',!!q&&a.getAttribute('data-name').indexOf(q)<0)});document.querySelectorAll('.doc-search').forEach(function(s){if(s.value!==q&&document.activeElement!==s)s.value=q})}
(function(){try{var v=(localStorage.getItem('aiesDocTheme')||'').split('|');if(v[0]){var b=[].slice.call(document.querySelectorAll('.doc-theme button')).filter(function(x){return x.getAttribute('data-t')===v[0]&&x.getAttribute('data-p')===(v[1]||'current')})[0];if(b)docTheme(b)}}catch(e){}
 document.querySelectorAll('.doc-stage a[href]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault()})});
 document.querySelectorAll('.doc-stage form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});})();
function docCopyText(b,t){var done=function(){b.classList.add('is-copied');var s=b.querySelector('span');if(s){s.textContent='Copied';setTimeout(function(){s.textContent='Copy';b.classList.remove('is-copied')},1400)}};
 if(navigator.clipboard){navigator.clipboard.writeText(t).then(done,fb)}else fb();
 function fb(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){}a.remove()}}
