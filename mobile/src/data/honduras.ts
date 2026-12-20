// Departamentos de Honduras con sus municipios principales (la lista no está completa).
// En el selector también se puede escribir cualquier otro municipio o lugar.
export interface Departamento {
  dept: string;
  municipios: string[];
}

export const HONDURAS: Departamento[] = [
  { dept: 'Atlántida', municipios: ['La Ceiba', 'Tela', 'El Porvenir', 'Jutiapa'] },
  { dept: 'Choluteca', municipios: ['Choluteca', 'Pespire', 'San Marcos de Colón', 'El Triunfo'] },
  { dept: 'Colón', municipios: ['Trujillo', 'Tocoa', 'Sabá', 'Sonaguera'] },
  {
    dept: 'Comayagua',
    municipios: ['Comayagua', 'Siguatepeque', 'La Libertad', 'Villa de San Antonio', 'Ajuterique', 'Lejamaní', 'Minas de Oro'],
  },
  { dept: 'Copán', municipios: ['Santa Rosa de Copán', 'Copán Ruinas', 'La Entrada'] },
  {
    dept: 'Cortés',
    municipios: ['San Pedro Sula', 'Choloma', 'Puerto Cortés', 'Villanueva', 'La Lima', 'Potrerillos', 'Omoa', 'San Manuel', 'Pimienta'],
  },
  { dept: 'El Paraíso', municipios: ['Danlí', 'Yuscarán', 'El Paraíso', 'Trojes'] },
  {
    dept: 'Francisco Morazán',
    municipios: ['Distrito Central (Tegucigalpa)', 'Talanga', 'Valle de Ángeles', 'Santa Lucía', 'Ojojona', 'Sabanagrande'],
  },
  { dept: 'Gracias a Dios', municipios: ['Puerto Lempira'] },
  { dept: 'Intibucá', municipios: ['La Esperanza', 'Intibucá', 'Jesús de Otoro'] },
  { dept: 'Islas de la Bahía', municipios: ['Roatán', 'Utila', 'Guanaja'] },
  { dept: 'La Paz', municipios: ['La Paz', 'Marcala', 'Santa Ana'] },
  { dept: 'Lempira', municipios: ['Gracias', 'Erandique'] },
  { dept: 'Ocotepeque', municipios: ['Ocotepeque'] },
  { dept: 'Olancho', municipios: ['Juticalpa', 'Catacamas', 'Campamento', 'Santa María del Real', 'San Esteban'] },
  { dept: 'Santa Bárbara', municipios: ['Santa Bárbara', 'Quimistán', 'Trinidad', 'Macuelizo'] },
  { dept: 'Valle', municipios: ['Nacaome', 'San Lorenzo', 'Amapala'] },
  { dept: 'Yoro', municipios: ['Yoro', 'El Progreso', 'Olanchito', 'Morazán', 'Victoria'] },
];
