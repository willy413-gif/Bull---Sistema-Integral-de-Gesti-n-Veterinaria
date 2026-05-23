import { tipoPresentacion } from '@/common/enums/tipos.enum';
export interface listarStock {
  id: number;
  presentacion: tipoPresentacion;
  precioUnitario: number;
  stock: number;
  stockMinimo: number;
}
