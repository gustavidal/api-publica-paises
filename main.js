'use strict'

const CONTINENTES = {
    'Americas':  'americas',
    'Europe':    'europa',
    'Asia':      'asia',
    'Africa':    'africa',
    'Oceania':   'oceania',
    'Antarctic': 'antartica',
}

const CONTINENTES_PT = {
    'Americas':  'Américas',
    'Europe':    'Europa',
    'Asia':      'Ásia',
    'Africa':    'África',
    'Oceania':   'Oceania',
    'Antarctic': 'Antártida',
}

let todosPaises = []

// ==========================
// UTILIDADES
// ==========================

function definirClasse(continente) {
    return CONTINENTES[continente] || ''
}

function definirContinente(continente) {
    return CONTINENTES_PT[continente] || continente
}

function formatarPopulacao(populacao) {
    return Number(populacao).toLocaleString('pt-BR') + ' hab.'
}

function nomePt(pais) {
    if (pais.translations && pais.translations.por) {
        return pais.translations.por.common
    } else {
        return pais.name.common
    }
}

// ==========================
// UI
// ==========================

function criarCard(pais) {
    const card = document.createElement('div')
    card.classList.add('card', definirClasse(pais.region))

    const bandeira = document.createElement('img')
    bandeira.src = pais.flags.png
    bandeira.alt = 'Bandeira de ' + nomePt(pais)

    const nome = document.createElement('h3')
    nome.textContent = nomePt(pais)

    const oficial = document.createElement('p')
    oficial.classList.add('oficial')
    if (pais.translations && pais.translations.por) {
        oficial.textContent = pais.translations.por.official
    } else {
        oficial.textContent = pais.name.official
    }

    const capital = document.createElement('p')
    capital.textContent = '🏛️ Capital: ' + (pais.capital ? pais.capital[0] : '—')

    const populacao = document.createElement('p')
    populacao.textContent = '👥 População: ' + formatarPopulacao(pais.population)

    const regiao = document.createElement('p')
    regiao.textContent = '🌍 Região: ' + definirContinente(pais.region)

    const subregiao = document.createElement('p')
    subregiao.textContent = '🗺️ Sub-região: ' + (pais.subregion || '—')

    // Idiomas
    let idiomasTexto = '—'
    if (pais.languages) {
        const lista = Object.values(pais.languages)
        idiomasTexto = lista.join(', ')
    }

    const idiomas = document.createElement('p')
    idiomas.textContent = '🗣️ Idiomas: ' + idiomasTexto

    // Moedas
    let moedasTexto = '—'
    if (pais.currencies) {
        const lista = Object.values(pais.currencies).map(function (m) {
            return m.name
        })
        moedasTexto = lista.join(', ')
    }

    const moedas = document.createElement('p')
    moedas.textContent = '💰 Moeda: ' + moedasTexto

    const info = document.createElement('div')
    info.classList.add('card-info')

    info.append(
        nome,
        oficial,
        capital,
        populacao,
        regiao,
        subregiao,
        idiomas,
        moedas
    )

    card.append(bandeira, info)
    return card
}

function exibirErro(msg) {
    const el = document.getElementById('error-msg')
    el.textContent = msg
    setTimeout(function () {
        el.textContent = ''
    }, 4000)
}

// ==========================
// AUTOCOMPLETE
// ==========================

function criarItemSugestao(pais) {
    const li = document.createElement('li')

    const flag = document.createElement('img')
    flag.src = pais.flags.png

    const texto = document.createElement('span')
    texto.textContent = nomePt(pais)

    li.append(flag, texto)

    li.addEventListener('click', function () {
        document.getElementById('search-input').value = nomePt(pais)
        fecharAutocomplete()
        buscarPaises(nomePt(pais))
    })

    return li
}

function fecharAutocomplete() {
    const lista = document.getElementById('autocomplete')
    lista.innerHTML = ''
    lista.classList.remove('visivel')
}

function buscarSugestoes(query) {
    const lista = document.getElementById('autocomplete')

    if (query.length === 0) {
        fecharAutocomplete()
        return
    }

    const filtrados = filtrarPaises(query).slice(0, 8)

    const itens = filtrados.map(criarItemSugestao)
    lista.replaceChildren.apply(lista, itens)
    lista.classList.add('visivel')
}

// ==========================
// BUSCA
// ==========================

function filtrarPaises(query) {
    const resultado = []
    const busca = query.toLowerCase()

    for (let i = 0; i < todosPaises.length; i++) {
        const pais = todosPaises[i]
        const nome = nomePt(pais).toLowerCase()

        if (nome.indexOf(busca) !== -1) {
            resultado.push(pais)
        }
    }

    return resultado
}

function buscarPaises(query) {
    if (query.trim() === '') {
        exibirErro('Digite o nome de um país.')
        return
    }

    const paises = filtrarPaises(query)

    if (paises.length === 0) {
        document.getElementById('container').innerHTML = ''
        exibirErro('País não encontrado.')
        return
    }

    const cards = paises.map(criarCard)
    document.getElementById('container').replaceChildren.apply(
        document.getElementById('container'),
        cards
    )
}

// ==========================
// API (carregar tudo)
// ==========================

async function carregarPaises() {
    try {
        const res = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,region,subregion,population,capital,translations,languages,currencies')
        todosPaises = await res.json()
        console.log('Carregou:', todosPaises.length)
    } catch (e) {
        exibirErro('Erro ao carregar países.')
    }
}

carregarPaises()

// ==========================
// EVENTOS
// ==========================

document.getElementById('search-input').addEventListener('input', function (e) {
    buscarSugestoes(e.target.value)
})

document.getElementById('search-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        fecharAutocomplete()
        buscarPaises(e.target.value)
    }
})

document.getElementById('search-btn').addEventListener('click', function () {
    fecharAutocomplete()
    buscarPaises(document.getElementById('search-input').value)
})

document.addEventListener('click', function (e) {
    if (!e.target.closest('#input-wrapper')) {
        fecharAutocomplete()
    }
})