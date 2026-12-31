// @ts-check

import { inspect } from 'node:util'

/** @import { TokenType } from '#core/token-type' */

/**
 * @typedef {string | number | null} TokenLiteral
 */

/**
 * @typedef {Object} TokenOptions
 * @property {TokenType} type 
 * @property {string} lexeme 
 * @property {TokenLiteral} literal 
 * @property {number} line 
 */

export class Token {
    /**@type {TokenType}*/
    #type
    
    /**@type {string} */
    #lexeme

    /**@type {TokenLiteral} */
    #literal

    /**@type {number} */
    #line

    /**
     * @param {TokenOptions} options
     */
    constructor({ type, lexeme, literal, line }) {
        this.#type = type
        this.#lexeme = lexeme
        this.#literal = literal
        this.#line = line
    }

    get type() {
        return this.#type
    }

    get lexeme() {
        return this.#lexeme
    }

    get literal() {
        return this.#literal
    }

    get line() {
        return this.#line
    }

    [inspect.custom]() {
        return {
            type: this.#type, 
            lexeme: this.#lexeme,
            literal: this.#literal,
            line: this.#line      
        }
    }

    get [Symbol.toStringTag]() {
        return 'Token'
    }
}

