/**
 * RASCUNHO, sem revisão jurídica. Descreve o que o programa faz hoje. Os campos entre colchetes dependem
 * da BENOGUST e não podem ser inventados. Ao mudar o texto, mudar a versão em regras.ts.
 */
import { VERSAO_PRIVACIDADE, VERSAO_TERMOS } from './regras';

const CONTROLADOR = 'BENOGUST Soluções Agro, [RAZÃO SOCIAL], CNPJ [CNPJ], [ENDEREÇO]';
const CONTATO = '[E-MAIL DE PRIVACIDADE]';

const TERMOS = [
  ['O que é', 'O PulverizaCalc é uma calculadora gratuita de pulverização agrícola. O cálculo funciona sem conta. A conta serve para guardar projetos e abrir em outro aparelho.'],
  ['O que ele não faz', 'O programa não indica produto nem dose e não substitui a bula, o receituário agronômico nem o profissional responsável. Confira os resultados antes de usar no campo.'],
  ['Sua conta', 'Informe dados verdadeiros e guarde sua senha. Você pode excluir a conta a qualquer momento em Minha conta.'],
  ['Versão de teste', 'O programa está em validação. O serviço de contas pode mudar ou parar; mantenha uma cópia dos seus projetos pela exportação em JSON.'],
  ['Responsável', CONTROLADOR],
];
const PRIVACIDADE = [
  ['Quem cuida dos dados', `${CONTROLADOR}. Contato: ${CONTATO}`],
  ['O que guardamos', 'Nome, cidade, UF, e-mail, telefone (se informado), projetos que você salvar e o registro dos aceites, com versão, data e hora. Quem entra com Google tem guardado também o identificador da conta Google. Não pedimos CPF nem localização por GPS.'],
  ['Senha', 'A senha não é guardada nem enviada em texto. Fica no servidor apenas um código calculado a partir dela.'],
  ['Para que usamos', 'Para dar acesso à conta e aos projetos. O contato comercial da BENOGUST só acontece se você marcar a opção separada, e pode ser desligado em Minha conta. Recusar não limita o uso.'],
  ['Onde ficam', 'Em servidores da Cloudflare, que podem estar fora do Brasil. A entrada com Google envolve também o Google.'],
  ['Cookies', 'Usamos somente cookies necessários para manter a entrada na conta, por até 30 dias. Um código do endereço de rede é usado por até uma hora, para limitar tentativas de acesso.'],
  ['Seus direitos', 'Em Minha conta você corrige, baixa e exclui seus dados. Outros pedidos: ' + CONTATO],
  ['Prazo de guarda', 'Os dados ficam enquanto a conta existir. A exclusão apaga cadastro, projetos e aceites do banco. [PRAZO DE CÓPIAS DE SEGURANÇA E DE GUARDA LEGAL]'],
];

export function TextoLegal({ tipo }: { tipo: 'termos' | 'privacidade' }) {
  return (
    <div lang="pt-BR" className="text-xs leading-relaxed text-[#1A1A1A] flex flex-col gap-3">
      <p className="px-2 py-1.5 bg-[#FEF8E7] text-[#5C3D00] border border-[#E6B84C] rounded-[3px] font-semibold">
        Rascunho em revisão jurídica. Versão {tipo === 'termos' ? VERSAO_TERMOS : VERSAO_PRIVACIDADE}.
      </p>
      {(tipo === 'termos' ? TERMOS : PRIVACIDADE).map(([titulo, texto]) => (
        <section key={titulo}>
          <h3 className="font-bold">{titulo}</h3>
          <p>{texto}</p>
        </section>
      ))}
    </div>
  );
}
