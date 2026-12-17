
const errorHandler = (err, req, res, next) => {
    console.error(err.message);

    if (err.name === "ValidationError" || err.name === "CastError") {
        return res.status(400).json({
            message: err.message
        });
    }

    if (err.code === 11000) {
        return res.status(400).json({
            message: "Duplicate value detected"
        });
    }

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            message: "Invalid JSON request body"
        });
    }

    res.status(500).json({
        message: "Internal server error"
    });
};

export default errorHandler;
