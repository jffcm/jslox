// @ts-check 

import { TokenType } from '#core/token-type'
import { Token } from '#core/token'

/** @import { TokenLiteral } from '#core/token' */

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

    /** @type {ReadonlyMap<string, TokenType>} */
    static #KEYWORDS = new Map([
        ['and', TokenType.AND],
        ['class', TokenType.CLASS],
        ['else', TokenType.ELSE],
        ['false', TokenType.FALSE],
        ['for', TokenType.FOR],
        ['fun', TokenType.FUN],
        ['if', TokenType.IF],
        ['nil', TokenType.NIL],
        ['or', TokenType.OR],
        ['print', TokenType.PRINT],
        ['return', TokenType.RETURN],
        ['super', TokenType.SUPER],
        ['this', TokenType.THIS],
        ['true', TokenType.TRUE],
        ['var', TokenType.VAR],
        ['while', TokenType.WHILE],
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
            if (null !== token) {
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
            case '"':
                return this.#scanString()
            default:
                if (Scanner.#isDigit(character)) {
                    return this.#scanNumber()
                } else if (Scanner.#isAlpha(character)) {
                    return this.#scanIdentifier()
                }

                return null
        }
    }

    /**
     * @param {number} [offset=0]
     * @returns {string}
     */
    #peek(offset = 0) {
        return this.#source[this.#current + offset] ?? '\0'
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
     * @param {TokenLiteral} [literal=null]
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

    /**
     * @returns {Token | null}
     */
    #scanString() {
        while (this.#canAdvance() && this.#peek() !== '"') {
            if (this.#peek() === '\n') {
                ++this.#line
            }

            void this.#advance()
        }

        if (!this.#canAdvance()) {
            return null
        }

        // The closing ".
        void this.#advance()

        const literal = this.#source.slice(
            this.#start + 1,
            this.#current - 1
        )

        return this.#createToken(TokenType.STRING, literal)
    }

    /**
     * @returns {Token}
     */
    #scanNumber() {
        while (Scanner.#isDigit(this.#peek())) {
            this.#advance()
        }

        if ('.' === this.#peek() && Scanner.#isDigit(this.#peek(1))) {
            this.#advance()

            while (Scanner.#isDigit(this.#peek())) {
                this.#advance()
            }
        }

        const literal = this.#source.slice(this.#start, this.#current)

        return this.#createToken(TokenType.NUMBER, Number.parseFloat(literal))
    }


    /**
     * @returns {Token}
     */
    #scanIdentifier() {
        while (Scanner.#isAlphaNumeric(this.#peek())) {
            this.#advance()
        }

        const lexeme = this.#source.slice(this.#start, this.#current)
        const type = Scanner.#KEYWORDS.get(lexeme) ?? TokenType.IDENTIFIER

        return this.#createToken(type)
    }

    /**
     * 
     * @param {string} character
     * @returns {boolean} 
     */
    static #isAlpha(character) {
        return (character >= 'a' && character <= 'z')
            || (character >= 'A' && character <= 'Z')
            || character === '_'
    }

    /**
     * 
     * @param {string} character
     * @returns {boolean} 
     */
    static #isDigit(character) {
        return character >= '0' && character <= '9'
    }

    /**
     * 
     * @param {string} character
     * @returns {boolean} 
     */
    static #isAlphaNumeric(character) {
        return Scanner.#isAlpha(character) || Scanner.#isDigit(character)
    }
}


