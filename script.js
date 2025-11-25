
document.querySelector("#cep").addEventListener("blur", async () => {
    const cep = document.querySelector("#cep").value.replace(/\D/g, "");

    if (cep.length !== 8) return;

    try {
        const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await resp.json();

        if (data.erro) {
            alert("CEP não encontrado!");
            return;
        }

        document.querySelector("#logradouro").value = data.logradouro;
        document.querySelector("#bairro").value = data.bairro;
        document.querySelector("#cidade").value = data.localidade;
        document.querySelector("#estado").value = data.uf;

    } catch (error) {
        console.error("Erro ao buscar CEP:", error);
    }
});


document.querySelector("#formCliente").addEventListener("submit", async (e) => {
    e.preventDefault();

    const cliente = {
        nome: nome.value,
        email: email.value,
        telefone: telefone.value,
        cep: cep.value,
        logradouro: logradouro.value,
        bairro: bairro.value,
        cidade: cidade.value,
        estado: estado.value
    };

  
    const clientes = JSON.parse(localStorage.getItem("clientes")) || [];
    clientes.push(cliente);
    localStorage.setItem("clientes", JSON.stringify(clientes));


    buscarClima(cliente.cidade);
});


async function buscarClima(cidade) {
    const climaDiv = document.querySelector("#clima");
    climaDiv.innerHTML = "Carregando clima da cidade...";

    console.log(" Buscando clima para:", cidade);

    try {
      
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt&format=json`;
        console.log(" URL Geocoding:", geoUrl);

        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        console.log(" Dados do geocoding:", geoData);

        if (!geoData.results || geoData.results.length === 0) {
            climaDiv.innerHTML = "Cidade não encontrada na API de clima.";
            return;
        }

        const { latitude, longitude, timezone } = geoData.results[0];
        console.log("Lat:", latitude, "Lon:", longitude, "Timezone:", timezone);

       
        const climaUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=${timezone}`;
        console.log(" URL Clima:", climaUrl);

        const climaResponse = await fetch(climaUrl);
        const climaData = await climaResponse.json();

        console.log(" Dados do clima:", climaData);

        const temp = climaData.current_weather?.temperature;

        if (temp === undefined) {
            climaDiv.innerHTML = "Não foi possível obter a temperatura.";
            return;
        }

     
        let cor = "black";
        if (temp < 15) cor = "blue";
        else if (temp <= 30) cor = "green";
        else cor = "red";

      
        const horaCidade = new Date().toLocaleTimeString("pt-BR", { timeZone: timezone });

      
        climaDiv.innerHTML = `
            <h3>Clima de ${cidade}</h3>
            <p><strong>Temperatura:</strong> <span style="color:${cor};">${temp}°C</span></p>
            <p><strong>Hora local:</strong> ${horaCidade}</p>
        `;

    } catch (error) {
        climaDiv.innerHTML = "Erro ao buscar clima.";
        console.error(" Erro no clima:", error);
    }
}