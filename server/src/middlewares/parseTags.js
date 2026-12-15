export const parseTags = (req, res, next) => {
    if (req.body.tags) {
        req.body.tags = req.body.tags
            .split(",")
            .map(tag => tag.trim());
    }

    next();
};