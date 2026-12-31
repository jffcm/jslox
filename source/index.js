import { Scanner } from "#core/scanner"

process.title = 'lox'

const tokens = Scanner.from('var message = "Hello, World!\n"; print message')
for (const token of tokens) {
    console.log(token)
}