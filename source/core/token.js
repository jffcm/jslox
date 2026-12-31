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
    /**
     * @param {TokenOptions} options
     */
    constructor({ type, lexeme, literal = null, line }) {
        /** @readonly */
        this.type = type

        /** @readonly */
        this.lexeme = lexeme

        /** @readonly */
        this.literal = literal

        /** @readonly */
        this.line = line

        Object.freeze(this)
    }
    
    get [Symbol.toStringTag]() {
        return 'Token'
    }

    [inspect.custom]() {
        return `Token(${this.type}, ${inspect(this.lexeme)}, ${inspect(this.literal)}, line=${this.line})`
    }
}

