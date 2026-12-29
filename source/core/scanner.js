// @ts-check 

import { inspect, styleText } from 'node:util'

const TokenType = Object.freeze({
    // Single-character tokens.
    LEFT_PAREN: 'LEFT_PAREN',
    RIGHT_PAREN: 'RIGHT_PAREN',
    LEFT_BRACE: 'LEFT_BRACE',
    RIGHT_BRACE: 'RIGHT_BRACE',
    COMMA: 'COMMA',
    DOT: 'DOT',
    MINUS: 'MINUS',
    PLUS: 'PLUS',
    SEMICOLON: 'SEMICOLON',
    SLASH: 'SLASH',
    STAR: 'STAR',

    // One or two character tokens.
    BANG: 'BANG',
    BANG_EQUAL: 'BANG_EQUAL',
    EQUAL: 'EQUAL',
    EQUAL_EQUAL: 'EQUAL_EQUAL',
    GREATER: 'GREATER',
    GREATER_EQUAL: 'GREATER_EQUAL',
    LESS: 'LESS',
    LESS_EQUAL: 'LESS_EQUAL',

    // Literals.
    IDENTIFIER: 'IDENTIFIER',
    STRING: 'STRING',
    NUMBER: 'NUMBER',

    // Keywords.
    AND: 'AND',
    CLASS: 'CLASS',
    ELSE: 'ELSE',
    FALSE: 'FALSE',
    FUN: 'FUN',
    FOR: 'FOR',
    IF: 'IF',
    NIL: 'NIL',
    OR: 'OR',
    PRINT: 'PRINT',
    RETURN: 'RETURN', 
    SUPER: 'SUPER',
    THIS: 'THIS',
    TRUE: 'TRUE',
    VAR: 'VAR',
    WHILE: 'WHILE',

    EOF: 'EOF',
})

/**
 * @typedef {(typeof TokenType)[keyof typeof TokenType]} TokenType
 */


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

class Token {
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

export class Scanner {
    /** @type {ReadonlyMap<string, TokenType>} */
    static #SINGLE_CHARACTER_TOKENS = new Map([
        ['(', TokenType.LEFT_PAREN],
        [')', TokenType.RIGHT_PAREN],
        ['{', TokenType.LEFT_BRACE],
        ['}', TokenType.RIGHT_BRACE],
        [',', TokenType.COMMA],
        ['.', TokenType.DOT],
        ['-', TokenType.MINUS],
        ['+', TokenType.PLUS],
        [';', TokenType.SEMICOLON],
        ['*', TokenType.STAR],
    ])

    /**@type {string} */
    #source 

    /**@type {number} */
    #start = 0

    /**@type {number} */
    #current = 0
    
    /**@type {number} */
    #line = 1

    /**
     * @param {string} source 
     */
    constructor(source) {
        this.#source = source
    }

    /**
     * @param {string} source 
     * @returns {Scanner}
     */
    static from(source) {
        return new Scanner(source)
    }

    /**
     * @returns {Generator<Token, void, unknown>}
     */
    *[Symbol.iterator]() {
        while (this.#canAdvance()) {
            this.#start = this.#current

            const token = this.#scanNext()
            if (null != token) {
                yield token
            }
        }

        this.#start = this.#current

        yield this.#createToken(TokenType.EOF)
    }

    /**
     * @returns {Token | null}
     */
    #scanNext() {
        const character = this.#advance()
        const type = Scanner.#SINGLE_CHARACTER_TOKENS.get(character)

        if (undefined !== type) {
            return this.#createToken(type)
        }

        switch (character) {
            case '!': 
                return this.#createToken(this.#match('=') ? TokenType.BANG_EQUAL : TokenType.BANG)
            case '=': 
                return this.#createToken(this.#match('=') ? TokenType.EQUAL_EQUAL : TokenType.EQUAL)    
            case '>': 
                return this.#createToken(this.#match('=') ? TokenType.GREATER_EQUAL : TokenType.GREATER)     
            case '<': 
                return this.#createToken(this.#match('=') ? TokenType.LESS_EQUAL : TokenType.LESS)  
            case '/':
                if (this.#match('/')) {
                    this.#skipUntil('\n')
                    return null
                } 

                return this.#createToken(TokenType.SLASH)
            case '\n':
                ++this.#line
                // falls through
            case ' ':
            case '\r':
            case '\t':
                return null;    
            default: 
                return null
        }
    }

    /**
     * 
     * @returns {string}
     */
    #peek() {
        if (!this.#canAdvance()) {
            return '\0'
        }

        return this.#source[this.#current]
    }

    /**
     * @returns {boolean}
     */
    #canAdvance() {
        return this.#current < this.#source.length
    }

    /**
     * @returns {string}
     */
    #advance() {
        return this.#source[this.#current++] 
    }

    /**
     * @param {string} expected 
     * @returns {boolean}
     */
    #match(expected) {
        if (!this.#canAdvance()) {
            return false
        }

        if (this.#source[this.#current] !== expected) {
            return false
        }

        ++this.#current
        
        return true
    }

    /**
     * @param {TokenType} type 
     * @param {TokenLiteral} literal
     * @returns {Token}
     */
    #createToken(type, literal = null) {
        const text = this.#source.slice(this.#start, this.#current)
        return new Token({ type, lexeme: text, literal, line: this.#line })
    }

    /**
     * 
     * @param {string} delimiter 
     */
    #skipUntil(delimiter) {
        while (this.#canAdvance() && delimiter !== this.#peek()) {
            void this.#advance()
        }
    }
}