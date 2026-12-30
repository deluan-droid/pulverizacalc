/**
 * RASCUNHO 0.1 de 27/12/2026 (Margarete), sem revisão jurídica, ajustado ao que o programa faz hoje. Os campos entre
 * colchetes dependem da BENOGUST e não podem ser inventados. Ao mudar o texto, mudar a versão em regras.ts.
 */
import { VERSAO_PRIVACIDADE, VERSAO_TERMOS } from './regras';

const CONTROLADOR = 'BENOGUST Soluções Agro, [RAZÃO SOCIAL], CNPJ [CNPJ], [ENDEREÇO]';
const CONTATO = '[E-MAIL DE PRIVACIDADE]';

const TERMOS = [
  ['O que é', 'O PulverizaCalc é uma ferramenta gratuita da BENOGUST para planejar e conferir cálculos de pulverização agrícola. O código é aberto, sob licença MIT. O cálculo funciona sem conta; a conta serve para guardar projetos e abrir em outro aparelho.'],
  ['O que ele não faz', 'O programa não indica produto nem dose. Ele não substitui a bula, o receituário agronômico, o responsável técnico nem a calibração do equipamento. Nenhum resultado autoriza uma aplicação. Confira os valores antes de usar no campo.'],
  ['Uso dos resultados', 'Os resultados servem para planejamento e conferência. Não os apresente como laudo, receita ou garantia.'],
  ['Sua conta', 'A conta é para maiores de 18 anos. Informe dados verdadeiros e mantenha sua senha em sigilo. Você pode excluir a conta quando quiser em Minha conta. Contas usadas para fraude ou abuso podem ser suspensas.'],
  ['Disponibilidade', 'O programa está em validação e pode mudar, ficar fora do ar ou ser encerrado. Mantenha uma cópia dos seus projetos pela exportação em JSON.'],
  ['Catálogos e marcas', 'Marcas, modelos e catálogos pertencem aos seus donos. Confira os dados na fonte oficial do fabricante.'],
  ['Mudanças e lei aplicável', 'Mudanças nestes termos são avisadas em nova versão, com novo pedido de aceite. Vale a lei brasileira.'],
  ['Responsável', CONTROLADOR],
];
const PRIVACIDADE = [
  ['Quem cuida dos dados', `Controladora: ${CONTROLADOR}. Canal de privacidade: ${CONTATO}`],
  ['O que guardamos', 'Nome, cidade, UF, e-mail, telefone ou WhatsApp (se informado), os cálculos que você salvar na conta e o registro dos aceites, com versão, data e hora. Não pedimos CPF nem localização por GPS.'],
  ['Entrada com Google', 'Recebemos somente o perfil que você autorizar: nome, e-mail e o identificador da conta Google. A senha do Google não passa por nós.'],
  ['Senha', 'A senha não é guardada nem enviada em texto. Fica no servidor apenas um código calculado a partir dela.'],
  ['Registros técnicos', 'Endereço de rede (IP), navegador e erros podem ser tratados pelo servidor e pela hospedagem para manter o serviço e a segurança. Para limitar tentativas de acesso, guardamos por um curto período um código calculado a partir do IP e do e-mail.'],
  ['Para que usamos', 'Para cumprir o contrato de uso da conta, para a segurança e a prevenção de abuso e, quando couber, por legítimo interesse.'],
  ['Uso comercial', 'A BENOGUST só usa seu nome, cidade, e-mail e telefone para contato comercial se você marcar a opção separada. Ela é opcional e pode ser desligada em Minha conta. Recusar não bloqueia nada.'],
  ['Com quem compartilhamos', 'Não vendemos dados. Compartilhamos somente com os provedores necessários (Cloudflare, na hospedagem, e Google, se você entrar por ele), que podem estar fora do Brasil, e com autoridades, quando a lei exigir.'],
  ['Prazo de guarda', 'Os dados ficam enquanto a conta existir. A exclusão em Minha conta apaga cadastro, projetos e aceites do banco em uso. Cópias de segurança saem em prazo razoável, salvo o que a lei mandar guardar. [PRAZO DE CÓPIAS DE SEGURANÇA E DE GUARDA LEGAL]'],
  ['Seus direitos', 'Em Minha conta você corrige, baixa e exclui seus dados. Os demais direitos da LGPD podem ser pedidos pelo canal de privacidade: ' + CONTATO],
  ['Segurança', 'Os dados trafegam com criptografia e o acesso ao banco é restrito.'],
  ['Idade', 'A conta é destinada a adultos, com 18 anos ou mais.'],
  ['Cookies', 'Usamos somente cookies essenciais, para manter a entrada na conta por até 30 dias.'],
  ['Mudanças', 'Mudanças nesta política são publicadas aqui em nova versão.'],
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
