const menubutton=document.getElementById("menubutton");
const menupanel=document.getElementById("menupanel");
const statsoutput=document.getElementById("statsoutput");
const platformselect=document.getElementById("platformselect");
const gamemodeselect=document.getElementById("gamemodeselect");
const regionselect=document.getElementById("regionselect");
const statstable=document.getElementById("statstable");
const statsbody=document.getElementById("statsbody");
const filterbutton=document.getElementById("filterbutt");
const filterpanel=document.getElementById("filterpanel");
let herostats=[];
let heroinfos={};
let filteredHeroStats;


async function fetchAllheroesStats(platform,gamemode,region){
    herostats=[];
    try{
        const response= await fetch(`https://overfast-api.tekrop.fr/heroes/stats?platform=${platform}&gamemode=${gamemode}&region=${region}`);
        if(response.ok){
            herostats = await response.json();
        }else{
            throw new Error("Cant fetch All heros stats !");
        }
    }
    catch(error){
        console.error(error);
    }
}

async function fetchHeroInfos(){
    try{
        const response = await fetch("https://overfast-api.tekrop.fr/heroes");
        if(!response.ok) throw new Error("Cant fetch heroes infos list");
        const list = await response.json();
        list.forEach( hero =>{
            heroinfos[hero.key]={ name:hero.name,role:hero.role ,portrait:hero.portrait };
        });
    }
    catch(error){
        console.error(error);
    }
}

async function getAllHeroStats(){
    statsoutput.textContent="Loading...";
    await fetchHeroInfos();
    await fetchAllheroesStats(platformselect.value,gamemodeselect.value,regionselect.value);
    if(herostats.length<1){
        statsoutput.textContent="Could not load stats , try again !";
        return;
    }
    statstable.hidden=true;
    filterbutton.hidden=true;
    filterpanel.hidden=true;
    statsoutput.textContent="";
    filteredHeroStats=herostats;
    document.querySelector('.alphabitfilter[value="a_z_name"]').checked=true;
    document.querySelectorAll("#filterroles input").forEach(x=>x.checked=false);
    statstable.querySelectorAll("th").forEach(x=>delete x.dataset.order);
    showstats(herostats);
}

function togglemenu(){
    menupanel.hidden=!menupanel.hidden;
}

function togglefilters(){
    filterpanel.hidden=!filterpanel.hidden;
}

document.addEventListener("click", event=>{
    if(event.target!=menubutton && !menupanel.contains(event.target)) menupanel.hidden=true;
    if(event.target!=filterbutton && !filterpanel.contains(event.target)) filterpanel.hidden=true;
})

function createcell(value, colorclass){
    const td=document.createElement("td");
    const text=document.createElement("span");
    text.textContent=`${value ?? "/"}`;
    const bar=document.createElement("div");
    bar.className="bar";
    const fill=document.createElement("div");
    fill.className=colorclass;
    fill.style.width=`${Math.min(value ?? 0, 100)}%`;
    bar.appendChild(fill);
    td.append(text, bar);
    return td;
}

function showstats(herostats){
    statsbody.innerHTML="";
    herostats.forEach( h =>{
        const info=heroinfos[h.hero];
        const row=document.createElement("tr");
        const herocell=document.createElement("td");
        herocell.className="herocell";
        if(info?.portrait){
            const img=document.createElement("img");
            img.src=info.portrait;
            img.alt="";
            herocell.appendChild(img);
        }
        const name=document.createElement("span");
        name.textContent=info?.name ?? h.hero ?? "-";
        herocell.appendChild(name);

        row.appendChild(herocell);
        row.appendChild(createcell(h.pickrate, "fillpick"));
        row.appendChild(createcell(h.winrate, "fillwin"));
        row.appendChild(createcell(h.banrate, "fillban"));
        statsbody.appendChild(row);
    });
    statstable.hidden=false;
    filterbutton.hidden=false;
}

function getvalue(row,line){
    return parseFloat(row.cells[line].textContent) || 0;
}

function swaprows(a,b){
    const newtr = document.createElement("tr");
    a.replaceWith(newtr);
    b.replaceWith(a);
    newtr.replaceWith(b);
}

function arrangtable(type,tableLine){
    document.querySelectorAll(".alphabitfilter").forEach(r=>r.checked=false);
    statstable.querySelectorAll("th").forEach(x=>{
        if(x.textContent.trim()!==`${tableLine} %`) delete x.dataset.order;
    })
    const line=[...statstable.rows[0].cells].findIndex(x=>x.textContent.trim()===`${tableLine} %`);
    if (line<1) return;
    switch (type){
        case "ascending":
            for(let i=1;i<statstable.rows.length;i++){
                for(let j=i;j<statstable.rows.length;j++){
                    if(getvalue(statstable.rows[j],line)<getvalue(statstable.rows[i],line)){
                       swaprows(statstable.rows[i],statstable.rows[j]);
                    }
                }
            }
            break;
        case "descending":
           for(let i=1;i<statstable.rows.length;i++){
                for(let j=i;j<statstable.rows.length;j++){
                    if(getvalue(statstable.rows[j],line)>getvalue(statstable.rows[i],line)){
                       swaprows(statstable.rows[i],statstable.rows[j]);
                    }
                }
            }
            break;
    }

}

function filter(pressed){   
    switch(pressed.value){
        case "a_z_name":
            filteredHeroStats.sort((a,b)=>a.hero.localeCompare(b.hero));
            statstable.querySelectorAll("th").forEach(x=>delete x.dataset.order);
            break;
        case "z_a_name":
            filteredHeroStats.sort((a,b)=>b.hero.localeCompare(a.hero));
            statstable.querySelectorAll("th").forEach(x=>delete x.dataset.order);
            break;
        default:
            const checked=document.querySelectorAll("#filterroles input:checked");
            const roles=[...checked].map(role=>{
                return role.value;
            });            
            filteredHeroStats = herostats.filter(hero=>{
            return(roles.includes(heroinfos[hero.hero].role));
            });
            if(roles.length < 1) filteredHeroStats=herostats;
            break;
    }
    const sorted=document.querySelector("#statstable th[data-order]");
    showstats(filteredHeroStats);
    if(sorted) arrangtable(sorted.dataset.order,sorted.textContent.trim().replace(" %",""));
}