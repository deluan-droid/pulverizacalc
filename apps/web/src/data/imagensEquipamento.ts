// As imagens ficam num só lugar para o build "unico" embutir cada uma uma única vez.
import IMG_DRONE from '../assets/aistudio/drone-pulverizador_297cc9f3.webp';
import IMG_TRATOR from '../assets/aistudio/trator-pulverizador-montado_b9d4338b.webp';
import IMG_AUTOPROPELIDO from '../assets/aistudio/pulverizador-autopropelido_134f955d.webp';

export const imagemEquipamento = (drone: boolean, equipamento: string): string =>
  drone ? IMG_DRONE : equipamento === 'mountedTractor' ? IMG_TRATOR : IMG_AUTOPROPELIDO;
