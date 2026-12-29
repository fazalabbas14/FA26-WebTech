// Prints method, URL, status code and time once the response has finished
module.exports = function requestLogger(req, res, next) {
    const start = Date.now();

    res.on("finish", () => {
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - start} ms`);
    });

    next();
};
