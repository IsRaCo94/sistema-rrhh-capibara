import { printLogo } from './print-logo'

const DEFAULT_LOGO = `
 OL     ML     LL     LL      LLLLLMM       MLK    
  ML   KLLM   LL     LKKL     LM    LLM    LLLLY   
  JL   LM LK  ML    LL  MM    LK     LN   ULM LL   
   LL LL  KL ML    JLY  MLM   LLLLLLLM    LJ   LL  
    LML    LLLM    MLLLLLLLL  LK   MM    LLLLLLLLM 
    LLM     LL    KL      LL  LK    LM  LL      KLL 
    
    S I S T E M A   D E   O R G A N I G R A M A S
`

export function printNestJSLogo(logo = DEFAULT_LOGO) {
  printLogo(logo)
}
