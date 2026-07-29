const USERNAME = 'Junaid1206';

const LANG_COLORS = {
  JavaScript:'#f1e05a', TypeScript:'#3178c6', Python:'#3572A5', HTML:'#e34c26', CSS:'#563d7c',
  Java:'#b07219', 'C++':'#f34b7d', C:'#555555', 'C#':'#178600', PHP:'#4F5D95', Ruby:'#701516',
  Go:'#00ADD8', Rust:'#dea584', Swift:'#F05138', Kotlin:'#A97BFF', Dart:'#00B4AB', Shell:'#89e051',
  Vue:'#41b883', Solidity:'#AA6746', Jupyter:'#DA5B0B', 'Jupyter Notebook':'#DA5B0B'
};
function langColor(l){ return LANG_COLORS[l] || '#8b8fa3'; }

function categorize(r){
  const lang = r.language || '';
  const topics = (r.topics || []).map(t => t.toLowerCase());
  const name = (r.name || '').toLowerCase();
  const desc = (r.description || '').toLowerCase();
  const hay = topics.join(' ') + ' ' + name + ' ' + desc;
  if(['Python','Jupyter Notebook','R'].includes(lang) || /\b(ml|ai|model|neural|machine-learning)\b/.test(hay)) return 'ai';
  if(['Dart','Kotlin','Swift'].includes(lang) || /flutter|react-native|android|ios|mobile/.test(hay)) return 'mobile';
  if(['JavaScript','TypeScript','HTML','CSS','Vue'].includes(lang)) return 'web';
  return 'backend';
}
function badgeClass(cat){ return { ai:'badge-ai', web:'badge-web', mobile:'badge-mobile', backend:'badge-backend' }[cat] || 'badge-backend'; }
function catLabel(cat){ return { ai:'AI / ML', web:'Web', mobile:'Mobile', backend:'Backend' }[cat] || 'Backend'; }
function catIcon(cat){ return { ai:'🧠', web:'🌐', mobile:'📱', backend:'🗄️' }[cat] || '💻'; }

function timeAgo(dateStr){
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if(days < 1) return 'today';
  if(days < 30) return days + 'd ago';
  const months = Math.floor(days/30);
  if(months < 12) return months + 'mo ago';
  return Math.floor(months/12) + 'y ago';
}

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

window.handleTilt = function(e, card){
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
  card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
};

function projCardHTML(r, idx){
  const cat = categorize(r);
  return `
    <div class="proj-card" style="animation: fade-up 0.6s ease forwards; animation-delay:${Math.min(idx*0.05, 0.4)}s; opacity:0;" onmousemove="handleTilt(event,this)">
      <div class="proj-thumb">
        ${catIcon(cat)}
        <div class="proj-badges">
          <span class="badge ${badgeClass(cat)}">${catLabel(cat)}</span>
          ${r.stargazers_count > 0 ? `<span class="badge badge-featured">Featured</span>` : ''}
        </div>
      </div>
      <div class="proj-body">
        <div class="proj-name"><span class="proj-icon">${r.fork ? '⑂' : '◆'}</span>${r.name}</div>
        <div class="proj-desc">${r.description ? escapeHtml(r.description) : 'No description provided.'}</div>
        ${r.topics && r.topics.length ? `<div class="proj-topics">${r.topics.slice(0,4).map(t=>`<span class="proj-topic">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
        <div class="proj-meta">
          ${r.language ? `<span><span class="lang-dot" style="background:${langColor(r.language)}"></span>${r.language}</span>` : ''}
          <span>★ ${r.stargazers_count}</span>
          <span>${timeAgo(r.updated_at)}</span>
        </div>
        <div class="proj-links-row">
          ${r.homepage ? `<a href="${r.homepage}" target="_blank" rel="noopener" class="proj-btn">Live Demo ↗</a>` : ''}
          <a href="${r.html_url}" target="_blank" rel="noopener" class="proj-btn">GitHub ⬇</a>
        </div>
      </div>
    </div>
  `;
}

async function fetchGitHubData(){
  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${USERNAME}`),
    fetch(`https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=100`)
  ]);
  if(!userRes.ok || !reposRes.ok) throw new Error('GitHub API error');
  const user = await userRes.json();
  const repos = await reposRes.json();
  const allRepos = repos.filter(r => !r.private);
  return { user, allRepos };
}
