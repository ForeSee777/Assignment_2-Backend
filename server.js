require('dotenv').config();
const express = require('express');
const axios = require('axios');
const path = require('path');
const app = express();

app.use(express.static('public')); // Раздаем статику (html, css)
app.use(express.json());

// 1. CORE REQUIREMENT: WEATHER API 
app.get('/api/weather', async (req, res) => {
    const city = req.query.city;
    const apiKey = process.env.WEATHER_API_KEY;
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const response = await axios.get(url);
        const data = response.data;

        // Формируем JSON объект согласно заданию 
        const weatherData = {
            temperature: data.main.temp,          // 
            description: data.weather[0].description, // 
            coordinates: data.coord,              // 
            feels_like: data.main.feels_like,     // 
            wind_speed: data.wind.speed,          // 
            country_code: data.sys.country,       // 
            // Обработка дождя: API может не вернуть поле rain, если дождя нет
            rain_3h: data.rain ? data.rain['3h'] || 0 : 0 // 
        };

        res.json(weatherData);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка получения погоды' });
    }
});

// 2. ADDITIONAL API 1: NEWS (Пример) 
app.get('/api/news', async (req, res) => {
    const city = req.query.city; // Ищем новости по городу
    const apiKey = process.env.NEWS_API_KEY;
    // Пример URL (зависит от твоего API)
    const url = `https://newsapi.org/v2/everything?q=${city}&apiKey=${apiKey}&pageSize=3`;

    try {
        const response = await axios.get(url);
        res.json(response.data.articles); // Возвращаем только статьи
    } catch (error) {
        // Если API новостей недоступен, возвращаем пустой массив, чтобы не ломать сайт
        res.json([]); 
    }
    } catch (error) {
    console.error("ОШИБКА НОВОСТЕЙ:", error.response ? error.response.data : error.message);
    res.json([]); 

});


// 3. ADDITIONAL API 2: CURRENCY (Пример) 
// В критериях оценки указано "Two additional server-side APIs" 
app.get('/api/currency', async (req, res) => {
    const countryCode = req.query.code; // Получаем код страны из погоды
    const apiKey = process.env.CURRENCY_API_KEY;
    const baseCurrency = 'USD'; 
    
    // Примерная логика: получаем курсы
    const url = `https://v6.exchangerate-api.com/v6/${apiKey}/latest/${baseCurrency}`;

    try {
        const response = await axios.get(url);
        res.json({
            base: baseCurrency,
            rates: response.data.conversion_rates
        });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка валют' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));