import ListaPresupuestos from "../components/ListaPresupuestos";

/**
 * Page = punto de entrada de la ruta. La lógica de datos/UI vive en
 * components/ListaPresupuestos. Como el componente se monta de nuevo cada
 * vez que se navega a esta ruta, no hace falta ningún mecanismo extra de
 * "refresh": el propio montaje ya dispara el fetch.
 */
export default function ListaPresupuestosPage() {
  return <ListaPresupuestos />;
}