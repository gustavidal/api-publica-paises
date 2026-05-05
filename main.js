'use strict'

// Função que utiliza a API LibreTranslate para traduzir os valores dos atributos referentes à API RestCountries
async function traduzirTexto(texto) {
    try {
        const res = await fetch('https://libretranslate.de/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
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
        return texto // fallback
    }
}

// LINK DA API QUE RETORNA OS DADOS NECESSÁRIOS DOS PAÍSES
// https://restcountries.com/v3.1/all?fields=name,flags,population,region,capital,area,currencies,languages,borders,cca3

// LINK DA API QUE RETORNA OS PAÍSES DE DETERMINADA REGIÃO (africa, americas, antarctic, asia, europe, oceania)
// https://restcountries.com/v3.1/region/:region

// LINK DA API QUE RETORNA OS DADOS DE DETERMINADO PAÍS
// https://restcountries.com/v3.1/name/:country