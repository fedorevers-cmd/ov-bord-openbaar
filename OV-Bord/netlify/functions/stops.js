exports.handler = async function() {
    try {
        const response = await fetch("https://v0.ovapi.nl/stops");
        const data = await response.json();

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            body: JSON.stringify(data)
        };
    } catch (err) {
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: "Failed to fetch stops",
                details: err.message
            })
        };
    }
};
