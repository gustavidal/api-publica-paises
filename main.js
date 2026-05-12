'use strict'

const response = await fetch(
    'https://restcountries.com/v3.1/all?fields=name,flags,population,region,capital,area,currencies,languages,borders,cca3'
)

const paises = await response.json()

const buttons = document.querySelectorAll('.button-container button');

buttons.forEach(button => {
    button.addEventListener('click', () => {

        buttons.forEach(btn => {
            btn.classList.remove('active');
        });

        button.classList.add('active');
    });
});

// Função que utiliza a API LibreTranslate para traduzir os valores dos atributos referentes à API RestCountries
async function traduzirTexto(texto) {
    try {
        const res = await fetch('https://libretranslate.de/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                q: texto,
                source: 'pt',
                target: 'en',
                format: 'text'
            })
        })

        const data = await res.json()

        return data.translatedText
    } catch {
        return texto
    }
}

const criarCard = async function (pais) {
    const card = document.createElement('div')
    card.classList.add('card')

    const nome = document.createElement('h1')
    nome.textContent = await traduzirTexto(pais.name.common)

    const bandeira = document.createElement('img')
    bandeira.src = pais.flags.png
    bandeira.alt = pais.flags.alt

    const info1 = document.createElement('div')
    info1.classList.add('card-info')
    info1.innerHTML = `<span>Capital:</span> <span>${pais.capital[0]}</span>`
    
    const info2 = document.createElement('div')
    info2.classList.add('card-info')
    info2.innerHTML = `<span>População:</span> <span>${pais.population} habit.</span>`
    
    const info3 = document.createElement('div')
    info3.classList.add('card-info')
    info3.innerHTML = `<span>Área:</span> <span>${pais.area} km<sup>2</sup></span>`
    
    const info4 = document.createElement('div')
    info4.classList.add('card-info')

    // let siglaMoeda = pais.currencies[0]
    // info4.innerHTML = `<span>Moeda:</span> <span>${pais.siglaMoeda.name} (${siglaMoeda})</span>`
    
    const info5 = document.createElement('div')
    info5.classList.add('card-info')
    info5.innerHTML = `<span>Idiomas:</span> <span>${pais.capital[0]}</span>`

    card.append(nome, bandeira, info1, info2, info3, info4, info5)

    return card
}

const cards = await Promise.all(
    paises.map(criarCard)
)
document.getElementById('container').replaceChildren(...cards)