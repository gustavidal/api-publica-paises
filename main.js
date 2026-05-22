'use strict'

const regiaoMap = {
    africa:    'Africa',
    americas:  'Americas',
    antartida: 'Antarctic',
    asia:      'Asia',
    europa:    'Europe',
    oceania:   'Oceania'
}

const res    = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,population,region,capital,area,currencies,languages')
const paises = (await res.json()).sort(function (a, b) {
    return a.name.common.localeCompare(b.name.common)
})

let regiaoAtiva = null

const fonteAtual = function () {
    return regiaoAtiva ? paises.filter(function (p) { return p.region === regiaoAtiva }) : paises
}

// ── Helpers ───────────────────────────────────────────────────

const moeda = function (currencies) {
    const sigla = currencies && Object.keys(currencies)[0]
    if (!sigla) return 'N/A'
    const m = currencies[sigla]
    return `${m.name} (${m.symbol ?? sigla})`
}

const idiomas = function (languages) {
    return languages ? Object.values(languages).join(', ') : 'N/A'
}

const numero = function (n) {
    return n != null ? Number(n).toLocaleString('pt-BR') : 'N/A'
}

// ── Card ──────────────────────────────────────────────────────

const criarLinha = function (label, valor) {
    const div   = document.createElement('div')
    const left  = document.createElement('span')
    const right = document.createElement('span')
    div.classList.add('card-info')
    left.textContent  = label
    right.textContent = valor
    div.append(left, right)
    return div
}

const criarLinhaArea = function (valor) {
    const div   = document.createElement('div')
    const left  = document.createElement('span')
    const right = document.createElement('span')
    const sup   = document.createElement('sup')
    div.classList.add('card-info')
    left.textContent = 'Área:'
    sup.textContent  = '2'
    right.append(valor, ' km', sup)
    div.append(left, right)
    return div
}

const criarCard = function (pais) {
    const card     = document.createElement('div')
    const nome     = document.createElement('h1')
    const bandeira = document.createElement('img')

    card.classList.add('card')
    nome.textContent = pais.name.common
    bandeira.src     = pais.flags.png
    bandeira.alt     = pais.flags.alt || `Bandeira de ${pais.name.common}`

    card.append(
        nome,
        bandeira,
        criarLinha('Capital:',   pais.capital?.[0] ?? 'N/A'),
        criarLinha('População:', `${numero(pais.population)} hab.`),
        criarLinhaArea(numero(pais.area)),
        criarLinha('Moeda:',     moeda(pais.currencies)),
        criarLinha('Idiomas:',   idiomas(pais.languages))
    )

    return card
}

// ── Render ────────────────────────────────────────────────────

const render = function (lista) {
    const cards = lista.map(criarCard)
    document.getElementById('container').replaceChildren(...cards)
}

// ── Botões ────────────────────────────────────────────────────

const buttons = document.querySelectorAll('.button-container button')

buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
        const regiao = regiaoMap[btn.id]

        if (regiaoAtiva === regiao) {
            btn.classList.remove('active')
            regiaoAtiva = null
        } else {
            buttons.forEach(function (b) { b.classList.remove('active') })
            btn.classList.add('active')
            regiaoAtiva = regiao
        }

        document.getElementById('search-input').value = ''
        fecharAutocomplete()
        render(fonteAtual())
    })
})

// ── Autocomplete ──────────────────────────────────────────────

const fecharAutocomplete = function () {
    document.getElementById('autocomplete').replaceChildren()
    document.getElementById('autocomplete').classList.remove('visivel')
}

document.getElementById('search-input').addEventListener('input', function () {
    const termo = document.getElementById('search-input').value.trim().toLowerCase()

    if (termo.length < 2) { fecharAutocomplete(); return }

    const sugestoes = fonteAtual()
        .filter(function (p) { return p.name.common.toLowerCase().includes(termo) })
        .slice(0, 8)

    document.getElementById('autocomplete').replaceChildren()

    sugestoes.forEach(function (pais) {
        const li   = document.createElement('li')
        const img  = document.createElement('img')
        const span = document.createElement('span')

        img.src          = pais.flags.png
        img.alt          = pais.name.common
        span.textContent = pais.name.common

        li.append(img, span)
        li.addEventListener('click', function () {
            document.getElementById('search-input').value = pais.name.common
            fecharAutocomplete()
            render([pais])
        })
        document.getElementById('autocomplete').appendChild(li)
    })

    document.getElementById('autocomplete').classList.toggle('visivel', sugestoes.length > 0)
})

const buscar = function () {
    const termo = document.getElementById('search-input').value.trim().toLowerCase()
    fecharAutocomplete()
    const resultado = termo
        ? fonteAtual().filter(function (p) { return p.name.common.toLowerCase().includes(termo) })
        : fonteAtual()
    render(resultado)
}

document.getElementById('search-btn').addEventListener('click', buscar)

document.getElementById('search-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') buscar()
})

document.addEventListener('click', function (e) {
    if (!e.target.closest('#input-wrapper')) fecharAutocomplete()
})

// ── Init ──────────────────────────────────────────────────────
render(paises)
