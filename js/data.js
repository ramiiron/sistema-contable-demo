window.DEMO_DATA = {
  periodo: "Noviembre 2026",
  companies: [
    {
      id: "andes",
      name: "Comercial Andes SpA",
      rut: "76.111.111-1",
      giro: "Comercio minorista",
      regimen: "Pro Pyme General",
      remanenteAnterior: 35000,
      ppmRate: 1,
      tasks: [
        { id: "a1", label: "Cartola bancaria de noviembre", done: true },
        { id: "a2", label: "Confirmar factura de arriendo", done: true },
        { id: "a3", label: "Revisar nota de crédito 61-18", done: false },
        { id: "a4", label: "Aprobar asientos en borrador", done: false }
      ],
      documents: [
        { id: "v1", kind: "venta", docType: "Factura 33", folio: "1042", date: "04-11-2026", partner: "Retail Sur Ltda.", net: 1200000, exempt: 0, iva: 228000, total: 1428000, account: "Ventas", rule: "Ventas a clientes" },
        { id: "v2", kind: "venta", docType: "Factura 33", folio: "1043", date: "12-11-2026", partner: "Distribuidora Central SpA", net: 850000, exempt: 0, iva: 161500, total: 1011500, account: "Ventas", rule: "Ventas a clientes" },
        { id: "v3", kind: "venta", docType: "Boleta 39", folio: "8821", date: "20-11-2026", partner: "Ventas al detalle", net: 640000, exempt: 0, iva: 121600, total: 761600, account: "Ventas", rule: "Boletas del período" },
        { id: "v4", kind: "venta", docType: "Nota de crédito 61", folio: "18", date: "24-11-2026", partner: "Retail Sur Ltda.", net: -120000, exempt: 0, iva: -22800, total: -142800, account: "Ventas", rule: "Devolución de venta" },
        { id: "c1", kind: "compra", docType: "Factura 33", folio: "5520", date: "03-11-2026", partner: "Alimentos Sur SpA", net: 720000, exempt: 0, iva: 136800, total: 856800, account: "Mercaderías", rule: "Proveedor de mercadería" },
        { id: "c2", kind: "compra", docType: "Factura 33", folio: "991", date: "05-11-2026", partner: "Arriendos Plaza Ltda.", net: 450000, exempt: 0, iva: 85500, total: 535500, account: "Gasto de arriendo", rule: "Arriendo de local" },
        { id: "c3", kind: "compra", docType: "Factura 33", folio: "730", date: "15-11-2026", partner: "Servicios Logísticos Andes", net: 210000, exempt: 0, iva: 39900, total: 249900, account: "Gasto de fletes", rule: "Fletes y despacho" },
        { id: "c4", kind: "compra", docType: "Factura 33", folio: "2214", date: "18-11-2026", partner: "Papelería Oficina Total", net: 85000, exempt: 0, iva: 16150, total: 101150, account: "Gastos de oficina", rule: "Insumos de oficina" },
        { id: "c5", kind: "compra", docType: "Factura exenta 34", folio: "410", date: "21-11-2026", partner: "Seguros Cordillera", net: 0, exempt: 60000, iva: 0, total: 60000, account: "Gasto de seguros", rule: "Compra exenta" }
      ]
    },
    {
      id: "brisa",
      name: "Servicios Brisa Ltda.",
      rut: "76.222.222-2",
      giro: "Servicios profesionales",
      regimen: "Pro Pyme General",
      remanenteAnterior: 120000,
      ppmRate: 0.5,
      tasks: [
        { id: "b1", label: "Cartola bancaria de noviembre", done: false },
        { id: "b2", label: "Boletas de honorarios recibidas", done: false },
        { id: "b3", label: "Aprobar asientos en borrador", done: false }
      ],
      documents: [
        { id: "bv1", kind: "venta", docType: "Factura 33", folio: "318", date: "10-11-2026", partner: "Inmobiliaria Lago SpA", net: 980000, exempt: 0, iva: 186200, total: 1166200, account: "Ingresos por servicios", rule: "Servicios facturados" },
        { id: "bc1", kind: "compra", docType: "Factura 33", folio: "640", date: "08-11-2026", partner: "Arriendos Plaza Ltda.", net: 260000, exempt: 0, iva: 49400, total: 309400, account: "Gasto de arriendo", rule: "Arriendo de oficina" },
        { id: "bc2", kind: "compra", docType: "Factura 33", folio: "118", date: "17-11-2026", partner: "Software Nube SpA", net: 150000, exempt: 0, iva: 28500, total: 178500, account: "Gastos de software", rule: "Suscripciones" }
      ]
    },
    {
      id: "cordillera",
      name: "Taller Cordillera SpA",
      rut: "76.333.333-3",
      giro: "Reparación de vehículos",
      regimen: "Pro Pyme General",
      remanenteAnterior: 0,
      ppmRate: 1,
      tasks: [
        { id: "t1", label: "Cartola bancaria de noviembre", done: true },
        { id: "t2", label: "Inventario de repuestos", done: true },
        { id: "t3", label: "Aprobar asientos en borrador", done: false }
      ],
      documents: [
        { id: "tv1", kind: "venta", docType: "Factura 33", folio: "2040", date: "06-11-2026", partner: "Transportes Valle Ltda.", net: 2100000, exempt: 0, iva: 399000, total: 2499000, account: "Ingresos por servicios", rule: "Servicios de taller" },
        { id: "tv2", kind: "venta", docType: "Boleta 39", folio: "1190", date: "19-11-2026", partner: "Clientes particulares", net: 1300000, exempt: 0, iva: 247000, total: 1547000, account: "Ingresos por servicios", rule: "Boletas del período" },
        { id: "tc1", kind: "compra", docType: "Factura 33", folio: "884", date: "04-11-2026", partner: "Repuestos Motor SpA", net: 1250000, exempt: 0, iva: 237500, total: 1487500, account: "Mercaderías", rule: "Repuestos para venta" },
        { id: "tc2", kind: "compra", docType: "Factura 33", folio: "502", date: "14-11-2026", partner: "Arriendos Plaza Ltda.", net: 650000, exempt: 0, iva: 123500, total: 773500, account: "Gasto de arriendo", rule: "Arriendo de taller" }
      ]
    }
  ]
};
