import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiService {
  private genAI: GoogleGenerativeAI;

  constructor() {
    // 1. Pega a chave da API a partir das variáveis de ambiente
    const apiKey = process.env.GEMINI_API_KEY;

    // 2. Verifica se a chave existe. Se não, lança um erro claro.
    if (!apiKey) {
      throw new InternalServerErrorException(
        'GEMINI_API_KEY is not defined in the .env file.',
      );
    }

    // 3. Se a chave existir, o TypeScript agora sabe que 'apiKey' é uma string.
    //    O erro de tipagem desaparece.
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  // async getPropertyRecommendations(
  //   userPrompt: string,
  //   properties: any[],
  // ): Promise<any> {
  //   const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  //   // Simplifies the property list to save tokens and be clearer
  //   const simplifiedProperties = properties.map((p) => ({
  //     id: p.id,
  //     title: p.title,
  //     description: p.description,
  //     type: p.type,
  //     price: p.price,
  //     city: p.city,
  //     state: p.state,
  //   }));

  //   // O prompt que enviaremos para a IA
  //   const masterPrompt = `
  //     Você é um corretor de imóveis especialista e prestativo.
  //     Sua tarefa é analisar a solicitação de um cliente e uma lista de imóveis disponíveis em formato JSON, e então fornecer uma recomendação personalizada.

  //     **Solicitação do Cliente:**
  //     "${userPrompt}"

  //     **Lista de Imóveis Disponíveis (JSON):**
  //     ${JSON.stringify(simplifiedProperties, null, 2)}

  //     **Sua Resposta:**
  //     Analise a solicitação e a lista. Responda em formato JSON com a seguinte estrutura:
  //     {
  //       "resumo": "Um parágrafo amigável para o cliente, resumindo suas recomendações.",
  //       "recomendacoes": [
  //         {
  //           "idImovel": "o ID do imóvel recomendado",
  //           "pontosPositivos": "Uma lista em string dos pontos positivos do imóvel em relação ao pedido do cliente.",
  //           "pontosNegativos": "Uma lista em string dos pontos negativos ou que não atendem 100% ao pedido."
  //         }
  //       ]
  //     }
  //     Se nenhum imóvel for adequado, retorne uma lista de recomendações vazia e explique o motivo no resumo.
  //   `;

  //   try {
  //     const result = await model.generateContent(masterPrompt);
  //     const responseText = result.response.text();

  //     // Solução mais robusta: Encontra o início e o fim do objeto JSON na string
  //     const startIndex = responseText.indexOf('{');
  //     const endIndex = responseText.lastIndexOf('}');

  //     // Verifica se encontrou o início e o fim do objeto JSON
  //     if (startIndex === -1 || endIndex === -1) {
  //       throw new Error('A resposta da IA não contém um objeto JSON válido.');
  //     }

  //     // Extrai apenas a string que corresponde ao objeto JSON
  //     const jsonString = responseText.substring(startIndex, endIndex + 1);

  //     // Agora faz o parse da string JSON limpa e extraída
  //     return JSON.parse(jsonString);
  //   } catch (error) {
  //     console.error(
  //       'Erro ao comunicar com a API do Gemini ou ao fazer o parse:',
  //       error,
  //     );
  //     // Retorna um erro amigável caso a IA não responda ou o formato seja inválido
  //     return {
  //       resumo:
  //         'Desculpe, não consegui processar sua solicitação no momento. A resposta da IA estava em um formato inesperado. Tente novamente mais tarde.',
  //       recomendacoes: [],
  //     };
  //   }
  // }
}
