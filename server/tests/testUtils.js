const assert = require('node:assert/strict');

const createMockRes = () => {
    const response = {
        statusCode: 200,
        body: undefined,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
        cookie(name, value, options) {
            this.cookieValue = { name, value, options };
            return this;
        },
    };

    return response;
};

const runValidatorChain = async (validators, req) => {
    const res = createMockRes();

    for (const validator of validators) {
        if (typeof validator.run === 'function') {
            await validator.run(req);
            continue;
        }

        if (validator.name === 'validateRequest') {
            await new Promise((resolve, reject) => {
                validator(req, res, (err) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    resolve();
                });

                if (res.body !== undefined) {
                    resolve();
                }
            });
        }
    }

    return res;
};

const restore = (target, property, value) => {
    target[property] = value;
};

module.exports = {
    assert,
    createMockRes,
    runValidatorChain,
    restore,
};