export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      acciones_item: {
        Row: {
          creado_en: string
          nombre: string
        }
        Insert: {
          creado_en?: string
          nombre: string
        }
        Update: {
          creado_en?: string
          nombre?: string
        }
        Relationships: []
      }
      ajustes_saldo_proveedor: {
        Row: {
          confirmado_en: string
          confirmado_por: string | null
          id_proveedor: number
          importe_confirmado: number
        }
        Insert: {
          confirmado_en?: string
          confirmado_por?: string | null
          id_proveedor: number
          importe_confirmado: number
        }
        Update: {
          confirmado_en?: string
          confirmado_por?: string | null
          id_proveedor?: number
          importe_confirmado?: number
        }
        Relationships: [
          {
            foreignKeyName: "ajustes_saldo_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: true
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "ajustes_saldo_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: true
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      ajustes_stock: {
        Row: {
          cantidad_ajustada: number
          fecha_registro: string
          id_ajuste: number
          id_movimiento: number
          id_producto: number
          motivo: string
          stock_anterior: number
          stock_resultante: number
          tipo_ajuste: string
          usuario_responsable: string
        }
        Insert: {
          cantidad_ajustada: number
          fecha_registro?: string
          id_ajuste?: number
          id_movimiento: number
          id_producto: number
          motivo: string
          stock_anterior: number
          stock_resultante: number
          tipo_ajuste: string
          usuario_responsable: string
        }
        Update: {
          cantidad_ajustada?: number
          fecha_registro?: string
          id_ajuste?: number
          id_movimiento?: number
          id_producto?: number
          motivo?: string
          stock_anterior?: number
          stock_resultante?: number
          tipo_ajuste?: string
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "ajustes_stock_id_movimiento_fkey"
            columns: ["id_movimiento"]
            isOneToOne: false
            referencedRelation: "movimientos_stock"
            referencedColumns: ["id_movimiento"]
          },
          {
            foreignKeyName: "ajustes_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "ajustes_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "ajustes_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "ajustes_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "ajustes_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      alertas_stock: {
        Row: {
          activa: boolean
          fecha_actualizacion: string
          id_alerta: number
          id_producto: number
          notificar_email: boolean
          stock_minimo: number
        }
        Insert: {
          activa?: boolean
          fecha_actualizacion?: string
          id_alerta?: number
          id_producto: number
          notificar_email?: boolean
          stock_minimo?: number
        }
        Update: {
          activa?: boolean
          fecha_actualizacion?: string
          id_alerta?: number
          id_producto?: number
          notificar_email?: boolean
          stock_minimo?: number
        }
        Relationships: [
          {
            foreignKeyName: "alertas_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "alertas_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "alertas_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "alertas_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "alertas_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      alias_producto_proveedor: {
        Row: {
          descripcion_original: string
          fecha_creacion: string
          id_alias: number
          id_producto: number
          id_proveedor: number
          usuario_responsable: string
        }
        Insert: {
          descripcion_original: string
          fecha_creacion?: string
          id_alias?: number
          id_producto: number
          id_proveedor: number
          usuario_responsable?: string
        }
        Update: {
          descripcion_original?: string
          fecha_creacion?: string
          id_alias?: number
          id_producto?: number
          id_proveedor?: number
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "alias_producto_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "alias_producto_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "alias_producto_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "alias_producto_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "alias_producto_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "alias_producto_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "alias_producto_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      archivos_procesados: {
        Row: {
          confianza: number | null
          estado: string
          fecha_documento: string | null
          fecha_registro: string
          id_archivo_drive: string
          id_comprobante: number | null
          id_movimiento_cc: number | null
          id_proveedor: number | null
          manuscrito: boolean
          nombre: string
          numero_comprobante: string | null
          tipo_documento: string
        }
        Insert: {
          confianza?: number | null
          estado: string
          fecha_documento?: string | null
          fecha_registro?: string
          id_archivo_drive: string
          id_comprobante?: number | null
          id_movimiento_cc?: number | null
          id_proveedor?: number | null
          manuscrito?: boolean
          nombre: string
          numero_comprobante?: string | null
          tipo_documento: string
        }
        Update: {
          confianza?: number | null
          estado?: string
          fecha_documento?: string | null
          fecha_registro?: string
          id_archivo_drive?: string
          id_comprobante?: number | null
          id_movimiento_cc?: number | null
          id_proveedor?: number | null
          manuscrito?: boolean
          nombre?: string
          numero_comprobante?: string | null
          tipo_documento?: string
        }
        Relationships: []
      }
      archivos_procesados_nuevo: {
        Row: {
          estado: string
          fecha_documento: string | null
          fecha_registro: string
          id_archivo_drive: string
          id_comprobante: number | null
          id_movimiento_cc: number | null
          id_proveedor: number | null
          nombre: string
          numero_comprobante: string | null
          tipo_documento: string
        }
        Insert: {
          estado: string
          fecha_documento?: string | null
          fecha_registro?: string
          id_archivo_drive: string
          id_comprobante?: number | null
          id_movimiento_cc?: number | null
          id_proveedor?: number | null
          nombre: string
          numero_comprobante?: string | null
          tipo_documento: string
        }
        Update: {
          estado?: string
          fecha_documento?: string | null
          fecha_registro?: string
          id_archivo_drive?: string
          id_comprobante?: number | null
          id_movimiento_cc?: number | null
          id_proveedor?: number | null
          nombre?: string
          numero_comprobante?: string | null
          tipo_documento?: string
        }
        Relationships: []
      }
      asistente_comandos: {
        Row: {
          accion: string | null
          accion_tipo: string | null
          aprobado_at: string | null
          aprobado_por: string | null
          creado_por: string | null
          created_at: string
          estado: string
          frase: string
          frase_norm: string
          id: number
          imagen_path: string | null
          parametros: Json
        }
        Insert: {
          accion?: string | null
          accion_tipo?: string | null
          aprobado_at?: string | null
          aprobado_por?: string | null
          creado_por?: string | null
          created_at?: string
          estado?: string
          frase: string
          frase_norm: string
          id?: number
          imagen_path?: string | null
          parametros?: Json
        }
        Update: {
          accion?: string | null
          accion_tipo?: string | null
          aprobado_at?: string | null
          aprobado_por?: string | null
          creado_por?: string | null
          created_at?: string
          estado?: string
          frase?: string
          frase_norm?: string
          id?: number
          imagen_path?: string | null
          parametros?: Json
        }
        Relationships: []
      }
      asistente_fallos: {
        Row: {
          created_at: string
          frase: string
          id: number
          id_comando: number | null
          id_usuario: string | null
          motivo: string
        }
        Insert: {
          created_at?: string
          frase: string
          id?: number
          id_comando?: number | null
          id_usuario?: string | null
          motivo: string
        }
        Update: {
          created_at?: string
          frase?: string
          id?: number
          id_comando?: number | null
          id_usuario?: string | null
          motivo?: string
        }
        Relationships: [
          {
            foreignKeyName: "asistente_fallos_id_comando_fkey"
            columns: ["id_comando"]
            isOneToOne: false
            referencedRelation: "asistente_comandos"
            referencedColumns: ["id"]
          },
        ]
      }
      asistente_instrucciones: {
        Row: {
          created_at: string
          id: number
          imagen_path: string | null
          texto: string
          titulo: string
        }
        Insert: {
          created_at?: string
          id?: number
          imagen_path?: string | null
          texto: string
          titulo: string
        }
        Update: {
          created_at?: string
          id?: number
          imagen_path?: string | null
          texto?: string
          titulo?: string
        }
        Relationships: []
      }
      asistente_registro: {
        Row: {
          created_at: string
          entrada: string
          id: number
          id_producto: number | null
          id_usuario: string | null
          resultado: string
          tipo: string
        }
        Insert: {
          created_at?: string
          entrada: string
          id?: number
          id_producto?: number | null
          id_usuario?: string | null
          resultado: string
          tipo: string
        }
        Update: {
          created_at?: string
          entrada?: string
          id?: number
          id_producto?: number | null
          id_usuario?: string | null
          resultado?: string
          tipo?: string
        }
        Relationships: []
      }
      asistente_tareas: {
        Row: {
          created_at: string
          descripcion: string
          estado: string
          id: number
          id_comando: number | null
        }
        Insert: {
          created_at?: string
          descripcion: string
          estado?: string
          id?: number
          id_comando?: number | null
        }
        Update: {
          created_at?: string
          descripcion?: string
          estado?: string
          id?: number
          id_comando?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "asistente_tareas_id_comando_fkey"
            columns: ["id_comando"]
            isOneToOne: false
            referencedRelation: "asistente_comandos"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria: {
        Row: {
          accion: string
          datos_anteriores: Json | null
          datos_nuevos: Json | null
          descripcion: string
          fecha_registro: string
          id_auditoria: number
          modulo: string
          usuario_responsable: string
        }
        Insert: {
          accion: string
          datos_anteriores?: Json | null
          datos_nuevos?: Json | null
          descripcion: string
          fecha_registro?: string
          id_auditoria?: number
          modulo: string
          usuario_responsable: string
        }
        Update: {
          accion?: string
          datos_anteriores?: Json | null
          datos_nuevos?: Json | null
          descripcion?: string
          fecha_registro?: string
          id_auditoria?: number
          modulo?: string
          usuario_responsable?: string
        }
        Relationships: []
      }
      avisos: {
        Row: {
          descripcion: string | null
          estado: string | null
          fecha_creacion: string | null
          id_aviso: number
          id_comprobante: number | null
          tipo: string
          usuario: string | null
        }
        Insert: {
          descripcion?: string | null
          estado?: string | null
          fecha_creacion?: string | null
          id_aviso?: number
          id_comprobante?: number | null
          tipo: string
          usuario?: string | null
        }
        Update: {
          descripcion?: string | null
          estado?: string | null
          fecha_creacion?: string | null
          id_aviso?: number
          id_comprobante?: number | null
          tipo?: string
          usuario?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "avisos_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "comprobantes_compra"
            referencedColumns: ["id_comprobante"]
          },
          {
            foreignKeyName: "avisos_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "v_comprobantes_lista"
            referencedColumns: ["id_comprobante"]
          },
          {
            foreignKeyName: "avisos_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "v_costos_comprobante"
            referencedColumns: ["id_comprobante"]
          },
        ]
      }
      backup_ventas_prueba_20261029: {
        Row: {
          canal: string | null
          created_at: string | null
          direccion: string | null
          estado: string | null
          id_usuario: string | null
          id_venta: number | null
          items: Json | null
          medio_pago: number | null
          notas: string | null
          numero_rastreo: string | null
          total: number | null
          updated_at: string | null
        }
        Insert: {
          canal?: string | null
          created_at?: string | null
          direccion?: string | null
          estado?: string | null
          id_usuario?: string | null
          id_venta?: number | null
          items?: Json | null
          medio_pago?: number | null
          notas?: string | null
          numero_rastreo?: string | null
          total?: number | null
          updated_at?: string | null
        }
        Update: {
          canal?: string | null
          created_at?: string | null
          direccion?: string | null
          estado?: string | null
          id_usuario?: string | null
          id_venta?: number | null
          items?: Json | null
          medio_pago?: number | null
          notas?: string | null
          numero_rastreo?: string | null
          total?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      catalogos_envio: {
        Row: {
          abierto_en: string | null
          creado_en: string
          creado_por: string | null
          device_id: string | null
          etiqueta: string | null
          id: string
          lista: string
          pedidos: number
          texto: string | null
          titulo: string | null
          vence_en: string
        }
        Insert: {
          abierto_en?: string | null
          creado_en?: string
          creado_por?: string | null
          device_id?: string | null
          etiqueta?: string | null
          id?: string
          lista: string
          pedidos?: number
          texto?: string | null
          titulo?: string | null
          vence_en?: string
        }
        Update: {
          abierto_en?: string | null
          creado_en?: string
          creado_por?: string | null
          device_id?: string | null
          etiqueta?: string | null
          id?: string
          lista?: string
          pedidos?: number
          texto?: string | null
          titulo?: string | null
          vence_en?: string
        }
        Relationships: []
      }
      clientes: {
        Row: {
          condicion_iva: string
          cuit_dni: string | null
          email: string | null
          estado: string
          fecha_creacion: string
          id_cliente: number
          nombre: string
          telefono: string | null
          user_id: string | null
        }
        Insert: {
          condicion_iva?: string
          cuit_dni?: string | null
          email?: string | null
          estado?: string
          fecha_creacion?: string
          id_cliente?: number
          nombre: string
          telefono?: string | null
          user_id?: string | null
        }
        Update: {
          condicion_iva?: string
          cuit_dni?: string | null
          email?: string | null
          estado?: string
          fecha_creacion?: string
          id_cliente?: number
          nombre?: string
          telefono?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clientes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      codigos_referido: {
        Row: {
          codigo: string
          creado_en: string
          user_id: string
        }
        Insert: {
          codigo: string
          creado_en?: string
          user_id: string
        }
        Update: {
          codigo?: string
          creado_en?: string
          user_id?: string
        }
        Relationships: []
      }
      comprobantes_compra: {
        Row: {
          aprobado_por: string | null
          conciliacion: Json | null
          confirmacion_costos: Json | null
          confirmacion_stock: Json | null
          cta_cte_aplicada_at: string | null
          descuento: number | null
          estado: string
          fecha_aprobacion: string | null
          fecha_comprobante: string
          fecha_modificacion: string | null
          fecha_registro: string
          id_archivo_drive: string | null
          id_comprobante: number
          id_proveedor: number
          imagen_path: string | null
          imputa_costo: boolean
          imputa_cta_cte: boolean
          imputa_stock: boolean
          nota_revision: string | null
          numero_comprobante: string
          perc_iibb: number
          perc_iva: number
          retenciones: number | null
          signo_cta_cte: number | null
          subtotal: number
          tipo_comprobante: string
          total_comprobante: number
          total_iva: number
          total_percepciones: number
          usuario_modificacion: string | null
          usuario_responsable: string
        }
        Insert: {
          aprobado_por?: string | null
          conciliacion?: Json | null
          confirmacion_costos?: Json | null
          confirmacion_stock?: Json | null
          cta_cte_aplicada_at?: string | null
          descuento?: number | null
          estado?: string
          fecha_aprobacion?: string | null
          fecha_comprobante: string
          fecha_modificacion?: string | null
          fecha_registro?: string
          id_archivo_drive?: string | null
          id_comprobante?: number
          id_proveedor: number
          imagen_path?: string | null
          imputa_costo?: boolean
          imputa_cta_cte?: boolean
          imputa_stock?: boolean
          nota_revision?: string | null
          numero_comprobante: string
          perc_iibb?: number
          perc_iva?: number
          retenciones?: number | null
          signo_cta_cte?: number | null
          subtotal?: number
          tipo_comprobante: string
          total_comprobante?: number
          total_iva?: number
          total_percepciones?: number
          usuario_modificacion?: string | null
          usuario_responsable: string
        }
        Update: {
          aprobado_por?: string | null
          conciliacion?: Json | null
          confirmacion_costos?: Json | null
          confirmacion_stock?: Json | null
          cta_cte_aplicada_at?: string | null
          descuento?: number | null
          estado?: string
          fecha_aprobacion?: string | null
          fecha_comprobante?: string
          fecha_modificacion?: string | null
          fecha_registro?: string
          id_archivo_drive?: string | null
          id_comprobante?: number
          id_proveedor?: number
          imagen_path?: string | null
          imputa_costo?: boolean
          imputa_cta_cte?: boolean
          imputa_stock?: boolean
          nota_revision?: string | null
          numero_comprobante?: string
          perc_iibb?: number
          perc_iva?: number
          retenciones?: number | null
          signo_cta_cte?: number | null
          subtotal?: number
          tipo_comprobante?: string
          total_comprobante?: number
          total_iva?: number
          total_percepciones?: number
          usuario_modificacion?: string | null
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "comprobantes_compra_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "comprobantes_compra_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      comprobantes_compra_nuevo: {
        Row: {
          aprobado_por: string | null
          conciliacion: Json | null
          cta_cte_aplicada_at: string | null
          estado: string
          fecha_aprobacion: string | null
          fecha_comprobante: string
          fecha_registro: string
          id_archivo_drive: string | null
          id_comprobante: number
          id_proveedor: number
          imputa_cta_cte: boolean
          imputa_stock: boolean
          nota_revision: string | null
          numero_comprobante: string
          subtotal: number
          tipo_comprobante: string
          total_comprobante: number
          total_iva: number
          total_percepciones: number
          usuario_responsable: string
        }
        Insert: {
          aprobado_por?: string | null
          conciliacion?: Json | null
          cta_cte_aplicada_at?: string | null
          estado?: string
          fecha_aprobacion?: string | null
          fecha_comprobante: string
          fecha_registro?: string
          id_archivo_drive?: string | null
          id_comprobante?: number
          id_proveedor: number
          imputa_cta_cte?: boolean
          imputa_stock?: boolean
          nota_revision?: string | null
          numero_comprobante: string
          subtotal?: number
          tipo_comprobante: string
          total_comprobante?: number
          total_iva?: number
          total_percepciones?: number
          usuario_responsable: string
        }
        Update: {
          aprobado_por?: string | null
          conciliacion?: Json | null
          cta_cte_aplicada_at?: string | null
          estado?: string
          fecha_aprobacion?: string | null
          fecha_comprobante?: string
          fecha_registro?: string
          id_archivo_drive?: string | null
          id_comprobante?: number
          id_proveedor?: number
          imputa_cta_cte?: boolean
          imputa_stock?: boolean
          nota_revision?: string | null
          numero_comprobante?: string
          subtotal?: number
          tipo_comprobante?: string
          total_comprobante?: number
          total_iva?: number
          total_percepciones?: number
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "comprobantes_compra_nuevo_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores_nuevo"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      configuracion: {
        Row: {
          actualizado_en: string
          clave: string
          valor: string | null
        }
        Insert: {
          actualizado_en?: string
          clave: string
          valor?: string | null
        }
        Update: {
          actualizado_en?: string
          clave?: string
          valor?: string | null
        }
        Relationships: []
      }
      configuraciones_mapeo: {
        Row: {
          activo: boolean
          columna_cantidad: string | null
          columna_codigo: string | null
          columna_descripcion: string
          columna_descuento: string | null
          columna_precio: string
          fecha_creacion: string
          fila_inicio: number | null
          id_mapeo: number
          id_proveedor: number
          nombre_mapeo: string
          separador_csv: string | null
          tipo_origen: string
        }
        Insert: {
          activo?: boolean
          columna_cantidad?: string | null
          columna_codigo?: string | null
          columna_descripcion: string
          columna_descuento?: string | null
          columna_precio: string
          fecha_creacion?: string
          fila_inicio?: number | null
          id_mapeo?: number
          id_proveedor: number
          nombre_mapeo: string
          separador_csv?: string | null
          tipo_origen: string
        }
        Update: {
          activo?: boolean
          columna_cantidad?: string | null
          columna_codigo?: string | null
          columna_descripcion?: string
          columna_descuento?: string | null
          columna_precio?: string
          fecha_creacion?: string
          fila_inicio?: number | null
          id_mapeo?: number
          id_proveedor?: number
          nombre_mapeo?: string
          separador_csv?: string | null
          tipo_origen?: string
        }
        Relationships: [
          {
            foreignKeyName: "configuraciones_mapeo_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "configuraciones_mapeo_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      confirmaciones: {
        Row: {
          detalle: Json
          estado: string
          fecha_creacion: string
          fecha_decision: string | null
          id_confirmacion: number
          propuesta: string
          referencia: string
          respuesta: string | null
          tipo: string
        }
        Insert: {
          detalle?: Json
          estado?: string
          fecha_creacion?: string
          fecha_decision?: string | null
          id_confirmacion?: number
          propuesta: string
          referencia: string
          respuesta?: string | null
          tipo: string
        }
        Update: {
          detalle?: Json
          estado?: string
          fecha_creacion?: string
          fecha_decision?: string | null
          id_confirmacion?: number
          propuesta?: string
          referencia?: string
          respuesta?: string | null
          tipo?: string
        }
        Relationships: []
      }
      costos_baja_decision: {
        Row: {
          costo_actual: number
          costo_fuente: number
          decision: string
          documento: string | null
          fecha: string
          fecha_fuente: string
          fuente: string
          id: number
          id_producto: number
          nota: string | null
          usuario: string | null
        }
        Insert: {
          costo_actual: number
          costo_fuente: number
          decision: string
          documento?: string | null
          fecha?: string
          fecha_fuente: string
          fuente: string
          id?: never
          id_producto: number
          nota?: string | null
          usuario?: string | null
        }
        Update: {
          costo_actual?: number
          costo_fuente?: number
          decision?: string
          documento?: string | null
          fecha?: string
          fecha_fuente?: string
          fuente?: string
          id?: never
          id_producto?: number
          nota?: string | null
          usuario?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "costos_baja_decision_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "costos_baja_decision_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "costos_baja_decision_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "costos_baja_decision_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "costos_baja_decision_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      cuentas_proveedor: {
        Row: {
          fecha_actualizacion: string
          id_cuenta: number
          id_proveedor: number
          saldo_deuda: number
        }
        Insert: {
          fecha_actualizacion?: string
          id_cuenta?: number
          id_proveedor: number
          saldo_deuda?: number
        }
        Update: {
          fecha_actualizacion?: string
          id_cuenta?: number
          id_proveedor?: number
          saldo_deuda?: number
        }
        Relationships: [
          {
            foreignKeyName: "cuentas_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: true
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "cuentas_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: true
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      cuidados_mascota: {
        Row: {
          cada_dias: number | null
          creado_en: string
          fecha: string
          id_cuidado: number
          id_mascota: number
          id_producto: number | null
          recordar: boolean
          tipo: string
          titulo: string
          ultimo_aviso: string | null
          user_id: string
        }
        Insert: {
          cada_dias?: number | null
          creado_en?: string
          fecha: string
          id_cuidado?: number
          id_mascota: number
          id_producto?: number | null
          recordar?: boolean
          tipo?: string
          titulo: string
          ultimo_aviso?: string | null
          user_id?: string
        }
        Update: {
          cada_dias?: number | null
          creado_en?: string
          fecha?: string
          id_cuidado?: number
          id_mascota?: number
          id_producto?: number | null
          recordar?: boolean
          tipo?: string
          titulo?: string
          ultimo_aviso?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cuidados_mascota_id_mascota_fkey"
            columns: ["id_mascota"]
            isOneToOne: false
            referencedRelation: "mascotas_cliente"
            referencedColumns: ["id_mascota"]
          },
          {
            foreignKeyName: "cuidados_mascota_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "cuidados_mascota_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "cuidados_mascota_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "cuidados_mascota_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "cuidados_mascota_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      eventos_crecimiento: {
        Row: {
          codigo: string | null
          creado_en: string
          id: number
          id_producto: number | null
          tipo: string
          user_id: string | null
        }
        Insert: {
          codigo?: string | null
          creado_en?: string
          id?: number
          id_producto?: number | null
          tipo: string
          user_id?: string | null
        }
        Update: {
          codigo?: string | null
          creado_en?: string
          id?: number
          id_producto?: number | null
          tipo?: string
          user_id?: string | null
        }
        Relationships: []
      }
      historial_costos: {
        Row: {
          costo_anterior: number
          costo_nuevo: number
          fecha_registro: string
          id_historial: number
          id_producto: number
          origen_cambio: string
          usuario_responsable: string
        }
        Insert: {
          costo_anterior: number
          costo_nuevo: number
          fecha_registro?: string
          id_historial?: number
          id_producto: number
          origen_cambio: string
          usuario_responsable: string
        }
        Update: {
          costo_anterior?: number
          costo_nuevo?: number
          fecha_registro?: string
          id_historial?: number
          id_producto?: number
          origen_cambio?: string
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "historial_costos_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_costos_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_costos_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_costos_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_costos_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      historial_costos_producto: {
        Row: {
          cantidad_unitaria: number | null
          descuento_pct: number
          fecha_documento: string
          fecha_registro: string | null
          id_historial: number
          id_producto: number
          id_proveedor: number
          numero_documento: string | null
          precio_unitario: number
          tipo_fuente: string
          usuario_responsable: string | null
        }
        Insert: {
          cantidad_unitaria?: number | null
          descuento_pct?: number
          fecha_documento: string
          fecha_registro?: string | null
          id_historial?: never
          id_producto: number
          id_proveedor: number
          numero_documento?: string | null
          precio_unitario: number
          tipo_fuente: string
          usuario_responsable?: string | null
        }
        Update: {
          cantidad_unitaria?: number | null
          descuento_pct?: number
          fecha_documento?: string
          fecha_registro?: string | null
          id_historial?: never
          id_producto?: number
          id_proveedor?: number
          numero_documento?: string | null
          precio_unitario?: number
          tipo_fuente?: string
          usuario_responsable?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historial_costos_producto_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_costos_producto_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_costos_producto_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_costos_producto_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_costos_producto_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_costos_producto_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "historial_costos_producto_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      historial_precios: {
        Row: {
          documento_ref: string | null
          fecha_cambio: string | null
          id_historial: number
          id_producto: number
          margen_anterior: number | null
          margen_nuevo: number | null
          motivo: string | null
          porcentaje_cambio: number | null
          precio_anterior: number | null
          precio_nuevo: number
          tipo_cambio: string
          usuario_responsable: string | null
        }
        Insert: {
          documento_ref?: string | null
          fecha_cambio?: string | null
          id_historial?: number
          id_producto: number
          margen_anterior?: number | null
          margen_nuevo?: number | null
          motivo?: string | null
          porcentaje_cambio?: number | null
          precio_anterior?: number | null
          precio_nuevo: number
          tipo_cambio: string
          usuario_responsable?: string | null
        }
        Update: {
          documento_ref?: string | null
          fecha_cambio?: string | null
          id_historial?: number
          id_producto?: number
          margen_anterior?: number | null
          margen_nuevo?: number | null
          motivo?: string | null
          porcentaje_cambio?: number | null
          precio_anterior?: number | null
          precio_nuevo?: number
          tipo_cambio?: string
          usuario_responsable?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historial_precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "historial_precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      imagen_candidatas: {
        Row: {
          creada_at: string
          fuente: string | null
          id: number
          id_producto: number
          url: string
        }
        Insert: {
          creada_at?: string
          fuente?: string | null
          id?: number
          id_producto: number
          url: string
        }
        Update: {
          creada_at?: string
          fuente?: string | null
          id?: number
          id_producto?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "imagen_candidatas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "imagen_candidatas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "imagen_candidatas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "imagen_candidatas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "imagen_candidatas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      ingresos_sin_confirmar: {
        Row: {
          cantidad: number
          fecha: string | null
          id: number
          id_producto: number
          nota: string | null
          usuario: string | null
        }
        Insert: {
          cantidad: number
          fecha?: string | null
          id?: number
          id_producto: number
          nota?: string | null
          usuario?: string | null
        }
        Update: {
          cantidad?: number
          fecha?: string | null
          id?: number
          id_producto?: number
          nota?: string | null
          usuario?: string | null
        }
        Relationships: []
      }
      items_compra: {
        Row: {
          accion: string | null
          archivo_pdf_url: string | null
          cantidad: number
          codigo_proveedor: string | null
          descripcion_original: string
          descuento_pct: number
          estado_coincidencia: string
          factor_unidad: number
          id_comprobante: number
          id_item: number
          id_producto: number | null
          importe_total: number
          iva_pct: number
          perc_iibb: number
          perc_iva: number
          precio_unitario: number
        }
        Insert: {
          accion?: string | null
          archivo_pdf_url?: string | null
          cantidad: number
          codigo_proveedor?: string | null
          descripcion_original: string
          descuento_pct?: number
          estado_coincidencia?: string
          factor_unidad?: number
          id_comprobante: number
          id_item?: number
          id_producto?: number | null
          importe_total: number
          iva_pct?: number
          perc_iibb?: number
          perc_iva?: number
          precio_unitario: number
        }
        Update: {
          accion?: string | null
          archivo_pdf_url?: string | null
          cantidad?: number
          codigo_proveedor?: string | null
          descripcion_original?: string
          descuento_pct?: number
          estado_coincidencia?: string
          factor_unidad?: number
          id_comprobante?: number
          id_item?: number
          id_producto?: number | null
          importe_total?: number
          iva_pct?: number
          perc_iibb?: number
          perc_iva?: number
          precio_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "items_compra_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "comprobantes_compra"
            referencedColumns: ["id_comprobante"]
          },
          {
            foreignKeyName: "items_compra_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "v_comprobantes_lista"
            referencedColumns: ["id_comprobante"]
          },
          {
            foreignKeyName: "items_compra_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "v_costos_comprobante"
            referencedColumns: ["id_comprobante"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      items_compra_nuevo: {
        Row: {
          accion: string | null
          archivo_pdf_url: string | null
          cantidad: number
          codigo_proveedor: string | null
          descripcion_original: string
          descuento_pct: number
          estado_coincidencia: string
          factor_unidad: number
          id_comprobante: number
          id_item: number
          id_producto: number | null
          importe_total: number
          precio_unitario: number
        }
        Insert: {
          accion?: string | null
          archivo_pdf_url?: string | null
          cantidad: number
          codigo_proveedor?: string | null
          descripcion_original: string
          descuento_pct?: number
          estado_coincidencia?: string
          factor_unidad?: number
          id_comprobante: number
          id_item?: number
          id_producto?: number | null
          importe_total: number
          precio_unitario: number
        }
        Update: {
          accion?: string | null
          archivo_pdf_url?: string | null
          cantidad?: number
          codigo_proveedor?: string | null
          descripcion_original?: string
          descuento_pct?: number
          estado_coincidencia?: string
          factor_unidad?: number
          id_comprobante?: number
          id_item?: number
          id_producto?: number | null
          importe_total?: number
          precio_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "items_compra_nuevo_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "comprobantes_compra_nuevo"
            referencedColumns: ["id_comprobante"]
          },
          {
            foreignKeyName: "items_compra_nuevo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_nuevo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_nuevo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_nuevo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_nuevo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      items_venta: {
        Row: {
          cantidad: number
          descuento_item_pct: number
          id_item_venta: number
          id_producto: number
          id_venta: number
          importe_total: number
          precio_unitario: number
        }
        Insert: {
          cantidad: number
          descuento_item_pct?: number
          id_item_venta?: number
          id_producto: number
          id_venta: number
          importe_total: number
          precio_unitario: number
        }
        Update: {
          cantidad?: number
          descuento_item_pct?: number
          id_item_venta?: number
          id_producto?: number
          id_venta?: number
          importe_total?: number
          precio_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "items_venta_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_venta_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_venta_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_venta_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_venta_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_venta_id_venta_fkey"
            columns: ["id_venta"]
            isOneToOne: false
            referencedRelation: "ventas"
            referencedColumns: ["id_venta"]
          },
        ]
      }
      listas_importadas: {
        Row: {
          estado_final: string
          fecha_lista: string
          fecha_registro: string
          filas_totales: number
          id_lista_importada: number
          id_proveedor: number
          nombre_lista: string
          resumen: Json
          usuario_responsable: string
        }
        Insert: {
          estado_final: string
          fecha_lista: string
          fecha_registro?: string
          filas_totales?: number
          id_lista_importada?: never
          id_proveedor: number
          nombre_lista: string
          resumen?: Json
          usuario_responsable: string
        }
        Update: {
          estado_final?: string
          fecha_lista?: string
          fecha_registro?: string
          filas_totales?: number
          id_lista_importada?: never
          id_proveedor?: number
          nombre_lista?: string
          resumen?: Json
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "listas_importadas_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "listas_importadas_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      margenes_categoria: {
        Row: {
          categoria: string
          id_margen: number
          margen: number
          presentacion: string
        }
        Insert: {
          categoria: string
          id_margen?: number
          margen: number
          presentacion: string
        }
        Update: {
          categoria?: string
          id_margen?: number
          margen?: number
          presentacion?: string
        }
        Relationships: []
      }
      mascotas_cliente: {
        Row: {
          creado_en: string
          dias_duracion: number | null
          especie: string
          id_mascota: number
          id_producto: number | null
          nombre: string
          ultimo_aviso: string | null
          user_id: string
        }
        Insert: {
          creado_en?: string
          dias_duracion?: number | null
          especie?: string
          id_mascota?: number
          id_producto?: number | null
          nombre: string
          ultimo_aviso?: string | null
          user_id?: string
        }
        Update: {
          creado_en?: string
          dias_duracion?: number | null
          especie?: string
          id_mascota?: number
          id_producto?: number | null
          nombre?: string
          ultimo_aviso?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mascotas_cliente_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "mascotas_cliente_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "mascotas_cliente_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "mascotas_cliente_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "mascotas_cliente_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      medios_pago: {
        Row: {
          activo: boolean
          id_medio: number
          nombre: string
          tipo: string
        }
        Insert: {
          activo?: boolean
          id_medio?: number
          nombre: string
          tipo: string
        }
        Update: {
          activo?: boolean
          id_medio?: number
          nombre?: string
          tipo?: string
        }
        Relationships: []
      }
      movimientos_cuenta_proveedor: {
        Row: {
          concepto: string
          es_credito: boolean | null
          fecha_operacion: string
          fecha_registro: string
          id_movimiento_cc: number
          id_proveedor: number
          importe: number
          referencia_id: string | null
          saldo_resultante: number
          tipo: string
          usuario_responsable: string
        }
        Insert: {
          concepto: string
          es_credito?: boolean | null
          fecha_operacion: string
          fecha_registro?: string
          id_movimiento_cc?: number
          id_proveedor: number
          importe: number
          referencia_id?: string | null
          saldo_resultante: number
          tipo: string
          usuario_responsable: string
        }
        Update: {
          concepto?: string
          es_credito?: boolean | null
          fecha_operacion?: string
          fecha_registro?: string
          id_movimiento_cc?: number
          id_proveedor?: number
          importe?: number
          referencia_id?: string | null
          saldo_resultante?: number
          tipo?: string
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_cuenta_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "movimientos_cuenta_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      movimientos_cuenta_proveedor_nuevo: {
        Row: {
          concepto: string
          es_credito: boolean | null
          fecha_operacion: string
          fecha_registro: string
          id_movimiento_cc: number
          id_proveedor: number
          importe: number
          referencia_id: string | null
          saldo_resultante: number
          tipo: string
          usuario_responsable: string
        }
        Insert: {
          concepto: string
          es_credito?: boolean | null
          fecha_operacion: string
          fecha_registro?: string
          id_movimiento_cc?: number
          id_proveedor: number
          importe: number
          referencia_id?: string | null
          saldo_resultante: number
          tipo: string
          usuario_responsable: string
        }
        Update: {
          concepto?: string
          es_credito?: boolean | null
          fecha_operacion?: string
          fecha_registro?: string
          id_movimiento_cc?: number
          id_proveedor?: number
          importe?: number
          referencia_id?: string | null
          saldo_resultante?: number
          tipo?: string
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_cuenta_proveedor_nuevo_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores_nuevo"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      movimientos_stock: {
        Row: {
          cantidad: number
          fecha_registro: string
          id_movimiento: number
          id_producto: number
          origen: string
          referencia_id: string | null
          stock_resultante: number
          tipo_movimiento: string
          usuario_responsable: string
        }
        Insert: {
          cantidad: number
          fecha_registro?: string
          id_movimiento?: number
          id_producto: number
          origen: string
          referencia_id?: string | null
          stock_resultante: number
          tipo_movimiento: string
          usuario_responsable: string
        }
        Update: {
          cantidad?: number
          fecha_registro?: string
          id_movimiento?: number
          id_producto?: number
          origen?: string
          referencia_id?: string | null
          stock_resultante?: number
          tipo_movimiento?: string
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "movimientos_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "movimientos_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "movimientos_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "movimientos_stock_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      mp_transacciones: {
        Row: {
          amount: number | null
          created_at: string | null
          id: number
          id_venta: number
          payment_id: string
          preference_id: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          amount?: number | null
          created_at?: string | null
          id?: number
          id_venta: number
          payment_id: string
          preference_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          created_at?: string | null
          id?: number
          id_venta?: number
          payment_id?: string
          preference_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      ofertas: {
        Row: {
          activa: boolean
          banner: boolean
          desde: string
          hasta: string | null
          id_oferta: number
          id_producto: number
          precio_oferta: number
        }
        Insert: {
          activa?: boolean
          banner?: boolean
          desde?: string
          hasta?: string | null
          id_oferta?: never
          id_producto: number
          precio_oferta: number
        }
        Update: {
          activa?: boolean
          banner?: boolean
          desde?: string
          hasta?: string | null
          id_oferta?: never
          id_producto?: number
          precio_oferta?: number
        }
        Relationships: [
          {
            foreignKeyName: "ofertas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "ofertas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "ofertas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "ofertas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "ofertas_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      pagos: {
        Row: {
          fecha_registro: string
          id_medio: number
          id_pago: number
          id_venta: number
          monto: number
          referencia_externa: string | null
        }
        Insert: {
          fecha_registro?: string
          id_medio: number
          id_pago?: number
          id_venta: number
          monto: number
          referencia_externa?: string | null
        }
        Update: {
          fecha_registro?: string
          id_medio?: number
          id_pago?: number
          id_venta?: number
          monto?: number
          referencia_externa?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pagos_id_medio_fkey"
            columns: ["id_medio"]
            isOneToOne: false
            referencedRelation: "medios_pago"
            referencedColumns: ["id_medio"]
          },
          {
            foreignKeyName: "pagos_id_venta_fkey"
            columns: ["id_venta"]
            isOneToOne: false
            referencedRelation: "ventas"
            referencedColumns: ["id_venta"]
          },
        ]
      }
      pagos_proveedor: {
        Row: {
          fecha_pago: string
          fecha_registro: string
          id_movimiento_cc: number | null
          id_pago_prov: number
          id_proveedor: number
          medio_pago: string
          monto: number
          numero_referencia: string | null
          observaciones: string | null
          usuario_responsable: string
        }
        Insert: {
          fecha_pago: string
          fecha_registro?: string
          id_movimiento_cc?: number | null
          id_pago_prov?: number
          id_proveedor: number
          medio_pago: string
          monto: number
          numero_referencia?: string | null
          observaciones?: string | null
          usuario_responsable: string
        }
        Update: {
          fecha_pago?: string
          fecha_registro?: string
          id_movimiento_cc?: number | null
          id_pago_prov?: number
          id_proveedor?: number
          medio_pago?: string
          monto?: number
          numero_referencia?: string | null
          observaciones?: string | null
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "pagos_proveedor_id_movimiento_cc_fkey"
            columns: ["id_movimiento_cc"]
            isOneToOne: false
            referencedRelation: "movimientos_cuenta_proveedor"
            referencedColumns: ["id_movimiento_cc"]
          },
          {
            foreignKeyName: "pagos_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "pagos_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      perfil_lista_proveedor: {
        Row: {
          datos: Json
          fecha: string
          id_proveedor: number
          usuario_responsable: string | null
        }
        Insert: {
          datos: Json
          fecha?: string
          id_proveedor: number
          usuario_responsable?: string | null
        }
        Update: {
          datos?: Json
          fecha?: string
          id_proveedor?: number
          usuario_responsable?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "perfil_lista_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: true
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "perfil_lista_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: true
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      perfiles: {
        Row: {
          created_at: string
          email: string | null
          id: string
          nombre: string | null
          permisos: string[]
          rol: string
          telefono: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          id: string
          nombre?: string | null
          permisos?: string[]
          rol?: string
          telefono?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          nombre?: string | null
          permisos?: string[]
          rol?: string
          telefono?: string | null
        }
        Relationships: []
      }
      precios: {
        Row: {
          costo_unitario: number
          fecha_actualizacion: string
          id_precio: number
          id_producto: number
          margen_publico: number
          margen_reventa: number
          precio_publico: number
          precio_reventa: number
        }
        Insert: {
          costo_unitario?: number
          fecha_actualizacion?: string
          id_precio?: number
          id_producto: number
          margen_publico?: number
          margen_reventa?: number
          precio_publico?: number
          precio_reventa?: number
        }
        Update: {
          costo_unitario?: number
          fecha_actualizacion?: string
          id_precio?: number
          id_producto?: number
          margen_publico?: number
          margen_reventa?: number
          precio_publico?: number
          precio_reventa?: number
        }
        Relationships: [
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      productos: {
        Row: {
          cantidad_fraccion: number | null
          categoria: string
          codigo_ean: string | null
          codigo_interno: string
          costo_base: number | null
          descripcion: string | null
          descuento_pct: number
          es_fraccion: boolean
          es_insumo: boolean
          estado: string
          fecha_actualizacion: string
          fecha_alta: string
          fuente_url: string | null
          id_producto: number
          id_producto_padre: number | null
          id_proveedor: number | null
          imagen_intentada_at: string | null
          imagen_intentos: number
          imagen_url: string | null
          imagen_url_opcion: string | null
          ingresos_base: number
          ingresos_base_hasta: string | null
          iva_pct: number | null
          marca: string | null
          nombre: string
          percepcion_pct: number
          precio_referencia: boolean
          receta_cantidad: number | null
          receta_id_producto: number | null
          receta_pct: number | null
          retencion_pct: number
          seccion: string | null
          stock_actual: number
          stock_confirmado_at: string | null
          stock_minimo: number
          stock_referencia: number | null
          tiene_iva: boolean
          tipo_fraccion: string | null
          usuario_actualizacion: string | null
          vencimiento: string | null
          visible_web: boolean
        }
        Insert: {
          cantidad_fraccion?: number | null
          categoria: string
          codigo_ean?: string | null
          codigo_interno: string
          costo_base?: number | null
          descripcion?: string | null
          descuento_pct?: number
          es_fraccion?: boolean
          es_insumo?: boolean
          estado?: string
          fecha_actualizacion?: string
          fecha_alta?: string
          fuente_url?: string | null
          id_producto?: number
          id_producto_padre?: number | null
          id_proveedor?: number | null
          imagen_intentada_at?: string | null
          imagen_intentos?: number
          imagen_url?: string | null
          imagen_url_opcion?: string | null
          ingresos_base?: number
          ingresos_base_hasta?: string | null
          iva_pct?: number | null
          marca?: string | null
          nombre: string
          percepcion_pct?: number
          precio_referencia?: boolean
          receta_cantidad?: number | null
          receta_id_producto?: number | null
          receta_pct?: number | null
          retencion_pct?: number
          seccion?: string | null
          stock_actual?: number
          stock_confirmado_at?: string | null
          stock_minimo?: number
          stock_referencia?: number | null
          tiene_iva?: boolean
          tipo_fraccion?: string | null
          usuario_actualizacion?: string | null
          vencimiento?: string | null
          visible_web?: boolean
        }
        Update: {
          cantidad_fraccion?: number | null
          categoria?: string
          codigo_ean?: string | null
          codigo_interno?: string
          costo_base?: number | null
          descripcion?: string | null
          descuento_pct?: number
          es_fraccion?: boolean
          es_insumo?: boolean
          estado?: string
          fecha_actualizacion?: string
          fecha_alta?: string
          fuente_url?: string | null
          id_producto?: number
          id_producto_padre?: number | null
          id_proveedor?: number | null
          imagen_intentada_at?: string | null
          imagen_intentos?: number
          imagen_url?: string | null
          imagen_url_opcion?: string | null
          ingresos_base?: number
          ingresos_base_hasta?: string | null
          iva_pct?: number | null
          marca?: string | null
          nombre?: string
          percepcion_pct?: number
          precio_referencia?: boolean
          receta_cantidad?: number | null
          receta_id_producto?: number | null
          receta_pct?: number | null
          retencion_pct?: number
          seccion?: string | null
          stock_actual?: number
          stock_confirmado_at?: string | null
          stock_minimo?: number
          stock_referencia?: number | null
          tiene_iva?: boolean
          tipo_fraccion?: string | null
          usuario_actualizacion?: string | null
          vencimiento?: string | null
          visible_web?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "productos_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "productos_receta_id_producto_fkey"
            columns: ["receta_id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_receta_id_producto_fkey"
            columns: ["receta_id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_receta_id_producto_fkey"
            columns: ["receta_id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_receta_id_producto_fkey"
            columns: ["receta_id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_receta_id_producto_fkey"
            columns: ["receta_id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      propuestas_compra: {
        Row: {
          buscar_proveedor: boolean
          cantidad_sugerida: number
          categoria_nueva: string | null
          costos_referencia: string | null
          creado_por: string | null
          created_at: string
          estado: string
          id_producto: number | null
          id_propuesta: number
          motivo: string | null
          nombre_nuevo: string | null
          proveedores_evaluar: string | null
        }
        Insert: {
          buscar_proveedor?: boolean
          cantidad_sugerida: number
          categoria_nueva?: string | null
          costos_referencia?: string | null
          creado_por?: string | null
          created_at?: string
          estado?: string
          id_producto?: number | null
          id_propuesta?: never
          motivo?: string | null
          nombre_nuevo?: string | null
          proveedores_evaluar?: string | null
        }
        Update: {
          buscar_proveedor?: boolean
          cantidad_sugerida?: number
          categoria_nueva?: string | null
          costos_referencia?: string | null
          creado_por?: string | null
          created_at?: string
          estado?: string
          id_producto?: number | null
          id_propuesta?: never
          motivo?: string | null
          nombre_nuevo?: string | null
          proveedores_evaluar?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "propuestas_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "propuestas_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "propuestas_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "propuestas_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "propuestas_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      propuestas_mapeo: {
        Row: {
          created_at: string | null
          estado: string | null
          fecha_confirmacion: string | null
          id_item: number
          id_producto_propuesto: number
          id_propuesta: number
          ratio_similitud: number | null
          usuario_confirmacion: string | null
        }
        Insert: {
          created_at?: string | null
          estado?: string | null
          fecha_confirmacion?: string | null
          id_item: number
          id_producto_propuesto: number
          id_propuesta?: number
          ratio_similitud?: number | null
          usuario_confirmacion?: string | null
        }
        Update: {
          created_at?: string | null
          estado?: string | null
          fecha_confirmacion?: string | null
          id_item?: number
          id_producto_propuesto?: number
          id_propuesta?: number
          ratio_similitud?: number | null
          usuario_confirmacion?: string | null
        }
        Relationships: []
      }
      proveedores: {
        Row: {
          afecta_stock: boolean
          celular: string | null
          condicion_iva: string
          contacto: string | null
          cuit: string | null
          direccion: string | null
          documento_cta_cte: string
          email: string | null
          estado: string
          fecha_creacion: string
          fecha_modificacion: string | null
          id_proveedor: number
          nota: string | null
          razon_social: string
          telefono: string | null
          usuario_modificacion: string | null
        }
        Insert: {
          afecta_stock?: boolean
          celular?: string | null
          condicion_iva?: string
          contacto?: string | null
          cuit?: string | null
          direccion?: string | null
          documento_cta_cte?: string
          email?: string | null
          estado?: string
          fecha_creacion?: string
          fecha_modificacion?: string | null
          id_proveedor?: number
          nota?: string | null
          razon_social: string
          telefono?: string | null
          usuario_modificacion?: string | null
        }
        Update: {
          afecta_stock?: boolean
          celular?: string | null
          condicion_iva?: string
          contacto?: string | null
          cuit?: string | null
          direccion?: string | null
          documento_cta_cte?: string
          email?: string | null
          estado?: string
          fecha_creacion?: string
          fecha_modificacion?: string | null
          id_proveedor?: number
          nota?: string | null
          razon_social?: string
          telefono?: string | null
          usuario_modificacion?: string | null
        }
        Relationships: []
      }
      proveedores_nuevo: {
        Row: {
          condicion_iva: string
          cuit: string | null
          direccion: string | null
          documento_cta_cte: string
          email: string | null
          estado: string
          fecha_creacion: string
          id_proveedor: number
          razon_social: string
          telefono: string | null
        }
        Insert: {
          condicion_iva?: string
          cuit?: string | null
          direccion?: string | null
          documento_cta_cte?: string
          email?: string | null
          estado?: string
          fecha_creacion?: string
          id_proveedor?: number
          razon_social: string
          telefono?: string | null
        }
        Update: {
          condicion_iva?: string
          cuit?: string | null
          direccion?: string | null
          documento_cta_cte?: string
          email?: string | null
          estado?: string
          fecha_creacion?: string
          id_proveedor?: number
          razon_social?: string
          telefono?: string | null
        }
        Relationships: []
      }
      push_suscripciones: {
        Row: {
          auth: string
          creado_en: string
          endpoint: string
          p256dh: string
          user_id: string | null
        }
        Insert: {
          auth: string
          creado_en?: string
          endpoint: string
          p256dh: string
          user_id?: string | null
        }
        Update: {
          auth?: string
          creado_en?: string
          endpoint?: string
          p256dh?: string
          user_id?: string | null
        }
        Relationships: []
      }
      referidos: {
        Row: {
          codigo: string
          creado_en: string
          descuento_premio: number
          descuento_referido: number
          id_referido: number
          id_venta_premio: number | null
          id_venta_referido: number | null
          premio_estado: string
          referido: string
          referidor: string
        }
        Insert: {
          codigo: string
          creado_en?: string
          descuento_premio?: number
          descuento_referido?: number
          id_referido?: number
          id_venta_premio?: number | null
          id_venta_referido?: number | null
          premio_estado?: string
          referido: string
          referidor: string
        }
        Update: {
          codigo?: string
          creado_en?: string
          descuento_premio?: number
          descuento_referido?: number
          id_referido?: number
          id_venta_premio?: number | null
          id_venta_referido?: number | null
          premio_estado?: string
          referido?: string
          referidor?: string
        }
        Relationships: [
          {
            foreignKeyName: "referidos_id_venta_premio_fkey"
            columns: ["id_venta_premio"]
            isOneToOne: false
            referencedRelation: "ventas"
            referencedColumns: ["id_venta"]
          },
          {
            foreignKeyName: "referidos_id_venta_referido_fkey"
            columns: ["id_venta_referido"]
            isOneToOne: false
            referencedRelation: "ventas"
            referencedColumns: ["id_venta"]
          },
        ]
      }
      regla_impacto_historial: {
        Row: {
          antes_cta_cte: boolean | null
          antes_stock: boolean | null
          despues_cta_cte: boolean
          despues_stock: boolean
          fecha: string
          id: number
          id_proveedor: number
          motivo: string | null
          tipo_comprobante: string
          usuario: string | null
        }
        Insert: {
          antes_cta_cte?: boolean | null
          antes_stock?: boolean | null
          despues_cta_cte: boolean
          despues_stock: boolean
          fecha?: string
          id?: number
          id_proveedor: number
          motivo?: string | null
          tipo_comprobante: string
          usuario?: string | null
        }
        Update: {
          antes_cta_cte?: boolean | null
          antes_stock?: boolean | null
          despues_cta_cte?: boolean
          despues_stock?: boolean
          fecha?: string
          id?: number
          id_proveedor?: number
          motivo?: string | null
          tipo_comprobante?: string
          usuario?: string | null
        }
        Relationships: []
      }
      regla_impacto_proveedor: {
        Row: {
          accion_costo: string
          accion_cta_cte: string
          accion_stock: string
          actualizado_at: string
          actualizado_por: string | null
          afecta_cta_cte: boolean | null
          afecta_stock: boolean | null
          id_proveedor: number
          tipo_comprobante: string
        }
        Insert: {
          accion_costo?: string
          accion_cta_cte: string
          accion_stock: string
          actualizado_at?: string
          actualizado_por?: string | null
          afecta_cta_cte?: boolean | null
          afecta_stock?: boolean | null
          id_proveedor: number
          tipo_comprobante: string
        }
        Update: {
          accion_costo?: string
          accion_cta_cte?: string
          accion_stock?: string
          actualizado_at?: string
          actualizado_por?: string | null
          afecta_cta_cte?: boolean | null
          afecta_stock?: boolean | null
          id_proveedor?: number
          tipo_comprobante?: string
        }
        Relationships: [
          {
            foreignKeyName: "regla_impacto_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "regla_impacto_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "regla_impacto_proveedor_tipo_comprobante_fkey"
            columns: ["tipo_comprobante"]
            isOneToOne: false
            referencedRelation: "tipos_comprobante"
            referencedColumns: ["nombre"]
          },
        ]
      }
      respaldo_20261125_precios: {
        Row: {
          costo_unitario: number | null
          fecha_actualizacion: string | null
          id_precio: number | null
          id_producto: number | null
          margen_publico: number | null
          margen_reventa: number | null
          precio_publico: number | null
          precio_reventa: number | null
        }
        Insert: {
          costo_unitario?: number | null
          fecha_actualizacion?: string | null
          id_precio?: number | null
          id_producto?: number | null
          margen_publico?: number | null
          margen_reventa?: number | null
          precio_publico?: number | null
          precio_reventa?: number | null
        }
        Update: {
          costo_unitario?: number | null
          fecha_actualizacion?: string | null
          id_precio?: number | null
          id_producto?: number | null
          margen_publico?: number | null
          margen_reventa?: number | null
          precio_publico?: number | null
          precio_reventa?: number | null
        }
        Relationships: []
      }
      respaldo_20261125_productos: {
        Row: {
          cantidad_fraccion: number | null
          categoria: string | null
          codigo_ean: string | null
          codigo_interno: string | null
          costo_base: number | null
          descripcion: string | null
          descuento_pct: number | null
          es_fraccion: boolean | null
          es_insumo: boolean | null
          estado: string | null
          fecha_actualizacion: string | null
          fecha_alta: string | null
          fuente_url: string | null
          id_producto: number | null
          id_producto_padre: number | null
          imagen_intentada_at: string | null
          imagen_intentos: number | null
          imagen_url: string | null
          imagen_url_opcion: string | null
          ingresos_base: number | null
          ingresos_base_hasta: string | null
          iva_pct: number | null
          marca: string | null
          nombre: string | null
          percepcion_pct: number | null
          precio_referencia: boolean | null
          retencion_pct: number | null
          seccion: string | null
          stock_actual: number | null
          stock_confirmado_at: string | null
          stock_minimo: number | null
          stock_referencia: number | null
          tiene_iva: boolean | null
          tipo_fraccion: string | null
          usuario_actualizacion: string | null
          vencimiento: string | null
          visible_web: boolean | null
        }
        Insert: {
          cantidad_fraccion?: number | null
          categoria?: string | null
          codigo_ean?: string | null
          codigo_interno?: string | null
          costo_base?: number | null
          descripcion?: string | null
          descuento_pct?: number | null
          es_fraccion?: boolean | null
          es_insumo?: boolean | null
          estado?: string | null
          fecha_actualizacion?: string | null
          fecha_alta?: string | null
          fuente_url?: string | null
          id_producto?: number | null
          id_producto_padre?: number | null
          imagen_intentada_at?: string | null
          imagen_intentos?: number | null
          imagen_url?: string | null
          imagen_url_opcion?: string | null
          ingresos_base?: number | null
          ingresos_base_hasta?: string | null
          iva_pct?: number | null
          marca?: string | null
          nombre?: string | null
          percepcion_pct?: number | null
          precio_referencia?: boolean | null
          retencion_pct?: number | null
          seccion?: string | null
          stock_actual?: number | null
          stock_confirmado_at?: string | null
          stock_minimo?: number | null
          stock_referencia?: number | null
          tiene_iva?: boolean | null
          tipo_fraccion?: string | null
          usuario_actualizacion?: string | null
          vencimiento?: string | null
          visible_web?: boolean | null
        }
        Update: {
          cantidad_fraccion?: number | null
          categoria?: string | null
          codigo_ean?: string | null
          codigo_interno?: string | null
          costo_base?: number | null
          descripcion?: string | null
          descuento_pct?: number | null
          es_fraccion?: boolean | null
          es_insumo?: boolean | null
          estado?: string | null
          fecha_actualizacion?: string | null
          fecha_alta?: string | null
          fuente_url?: string | null
          id_producto?: number | null
          id_producto_padre?: number | null
          imagen_intentada_at?: string | null
          imagen_intentos?: number | null
          imagen_url?: string | null
          imagen_url_opcion?: string | null
          ingresos_base?: number | null
          ingresos_base_hasta?: string | null
          iva_pct?: number | null
          marca?: string | null
          nombre?: string | null
          percepcion_pct?: number | null
          precio_referencia?: boolean | null
          retencion_pct?: number | null
          seccion?: string | null
          stock_actual?: number | null
          stock_confirmado_at?: string | null
          stock_minimo?: number | null
          stock_referencia?: number | null
          tiene_iva?: boolean | null
          tipo_fraccion?: string | null
          usuario_actualizacion?: string | null
          vencimiento?: string | null
          visible_web?: boolean | null
        }
        Relationships: []
      }
      saldo_inicial_proveedor: {
        Row: {
          creado_at: string | null
          creado_por: string | null
          fecha_corte: string
          id_proveedor: number
          nota: string | null
          saldo: number
        }
        Insert: {
          creado_at?: string | null
          creado_por?: string | null
          fecha_corte: string
          id_proveedor: number
          nota?: string | null
          saldo: number
        }
        Update: {
          creado_at?: string | null
          creado_por?: string | null
          fecha_corte?: string
          id_proveedor?: number
          nota?: string | null
          saldo?: number
        }
        Relationships: [
          {
            foreignKeyName: "saldo_inicial_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: true
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "saldo_inicial_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: true
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
      saphirus_catalogo: {
        Row: {
          aroma: string
          cantidad: number
          created_at: string
          ean: string | null
          fecha_actualizacion: string
          id: number
          id_producto: number
          imagen_url: string | null
          marca: string | null
          nombre: string
          sku: string | null
          tamano: string
          usuario_actualizacion: string | null
        }
        Insert: {
          aroma?: string
          cantidad?: number
          created_at?: string
          ean?: string | null
          fecha_actualizacion?: string
          id?: number
          id_producto: number
          imagen_url?: string | null
          marca?: string | null
          nombre: string
          sku?: string | null
          tamano?: string
          usuario_actualizacion?: string | null
        }
        Update: {
          aroma?: string
          cantidad?: number
          created_at?: string
          ean?: string | null
          fecha_actualizacion?: string
          id?: number
          id_producto?: number
          imagen_url?: string | null
          marca?: string | null
          nombre?: string
          sku?: string | null
          tamano?: string
          usuario_actualizacion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saphirus_catalogo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "saphirus_catalogo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "saphirus_catalogo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "saphirus_catalogo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "saphirus_catalogo_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      tipos_comprobante: {
        Row: {
          activo: boolean
          es_custom: boolean
          id: number
          movimiento: string
          nombre: string
        }
        Insert: {
          activo?: boolean
          es_custom?: boolean
          id?: number
          movimiento: string
          nombre: string
        }
        Update: {
          activo?: boolean
          es_custom?: boolean
          id?: number
          movimiento?: string
          nombre?: string
        }
        Relationships: []
      }
      tmp_ocr: {
        Row: {
          clase: string | null
          fecha: string | null
          id: string | null
          monto: number | null
          numero: string | null
        }
        Insert: {
          clase?: string | null
          fecha?: string | null
          id?: string | null
          monto?: number | null
          numero?: string | null
        }
        Update: {
          clase?: string | null
          fecha?: string | null
          id?: string | null
          monto?: number | null
          numero?: string | null
        }
        Relationships: []
      }
      usuarios_autorizados: {
        Row: {
          email: string
          estado: string
          fecha_creacion: string
          id_usuario: number
          nombre: string
          rol: string
          ultimo_ingreso: string | null
        }
        Insert: {
          email: string
          estado?: string
          fecha_creacion?: string
          id_usuario?: number
          nombre: string
          rol?: string
          ultimo_ingreso?: string | null
        }
        Update: {
          email?: string
          estado?: string
          fecha_creacion?: string
          id_usuario?: number
          nombre?: string
          rol?: string
          ultimo_ingreso?: string | null
        }
        Relationships: []
      }
      ventas: {
        Row: {
          canal: string
          costo_envio: number
          descuento_global: number
          en_registro: boolean
          envio_cobrado: boolean
          envio_medio: string | null
          estado: string
          fecha_registro: string
          fecha_venta: string
          id_cliente: number | null
          id_medio_pedido: number | null
          id_venta: number
          motivo_anulacion: string | null
          mp_payment_id: string | null
          nota_pedido: string | null
          operacion_id: string
          subtotal: number
          total: number
          usuario_responsable: string
        }
        Insert: {
          canal?: string
          costo_envio?: number
          descuento_global?: number
          en_registro?: boolean
          envio_cobrado?: boolean
          envio_medio?: string | null
          estado?: string
          fecha_registro?: string
          fecha_venta?: string
          id_cliente?: number | null
          id_medio_pedido?: number | null
          id_venta?: number
          motivo_anulacion?: string | null
          mp_payment_id?: string | null
          nota_pedido?: string | null
          operacion_id: string
          subtotal?: number
          total?: number
          usuario_responsable: string
        }
        Update: {
          canal?: string
          costo_envio?: number
          descuento_global?: number
          en_registro?: boolean
          envio_cobrado?: boolean
          envio_medio?: string | null
          estado?: string
          fecha_registro?: string
          fecha_venta?: string
          id_cliente?: number | null
          id_medio_pedido?: number | null
          id_venta?: number
          motivo_anulacion?: string | null
          mp_payment_id?: string | null
          nota_pedido?: string | null
          operacion_id?: string
          subtotal?: number
          total?: number
          usuario_responsable?: string
        }
        Relationships: [
          {
            foreignKeyName: "ventas_id_cliente_fkey"
            columns: ["id_cliente"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id_cliente"]
          },
          {
            foreignKeyName: "ventas_id_medio_pedido_fkey"
            columns: ["id_medio_pedido"]
            isOneToOne: false
            referencedRelation: "medios_pago"
            referencedColumns: ["id_medio"]
          },
        ]
      }
      vinculo_lista_proveedor: {
        Row: {
          clave: string
          fecha: string
          id_producto: number
          id_proveedor: number
          id_vinculo: number
          texto_original: string
          tipo: string
          usuario_responsable: string | null
        }
        Insert: {
          clave: string
          fecha?: string
          id_producto: number
          id_proveedor: number
          id_vinculo?: never
          texto_original: string
          tipo: string
          usuario_responsable?: string | null
        }
        Update: {
          clave?: string
          fecha?: string
          id_producto?: number
          id_proveedor?: number
          id_vinculo?: never
          texto_original?: string
          tipo?: string
          usuario_responsable?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vinculo_lista_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "vinculo_lista_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "vinculo_lista_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "vinculo_lista_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "vinculo_lista_proveedor_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "vinculo_lista_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id_proveedor"]
          },
          {
            foreignKeyName: "vinculo_lista_proveedor_id_proveedor_fkey"
            columns: ["id_proveedor"]
            isOneToOne: false
            referencedRelation: "v_cuadre_cta_cte"
            referencedColumns: ["id_proveedor"]
          },
        ]
      }
    }
    Views: {
      catalogo_web: {
        Row: {
          cantidad_fraccion: number | null
          categoria: string | null
          descripcion: string | null
          disponible: boolean | null
          es_fraccion: boolean | null
          id_producto: number | null
          id_producto_padre: number | null
          imagen_url: string | null
          marca: string | null
          nombre: string | null
          precio_oferta: number | null
          precio_publico: number | null
          tipo_fraccion: string | null
        }
        Relationships: [
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "productos_id_producto_padre_fkey"
            columns: ["id_producto_padre"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      items_compra_pendientes_limpios: {
        Row: {
          archivo_pdf_url: string | null
          cantidad: number | null
          codigo_proveedor: string | null
          descripcion_original: string | null
          descuento_pct: number | null
          estado_coincidencia: string | null
          factor_unidad: number | null
          id_comprobante: number | null
          id_item: number | null
          id_producto: number | null
          importe_total: number | null
          precio_unitario: number | null
        }
        Insert: {
          archivo_pdf_url?: string | null
          cantidad?: number | null
          codigo_proveedor?: string | null
          descripcion_original?: string | null
          descuento_pct?: number | null
          estado_coincidencia?: string | null
          factor_unidad?: number | null
          id_comprobante?: number | null
          id_item?: number | null
          id_producto?: number | null
          importe_total?: number | null
          precio_unitario?: number | null
        }
        Update: {
          archivo_pdf_url?: string | null
          cantidad?: number | null
          codigo_proveedor?: string | null
          descripcion_original?: string | null
          descuento_pct?: number | null
          estado_coincidencia?: string | null
          factor_unidad?: number | null
          id_comprobante?: number | null
          id_item?: number | null
          id_producto?: number | null
          importe_total?: number | null
          precio_unitario?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "items_compra_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "comprobantes_compra"
            referencedColumns: ["id_comprobante"]
          },
          {
            foreignKeyName: "items_compra_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "v_comprobantes_lista"
            referencedColumns: ["id_comprobante"]
          },
          {
            foreignKeyName: "items_compra_id_comprobante_fkey"
            columns: ["id_comprobante"]
            isOneToOne: false
            referencedRelation: "v_costos_comprobante"
            referencedColumns: ["id_comprobante"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      panel_productos: {
        Row: {
          categoria: string | null
          codigo_interno: string | null
          es_fraccion: boolean | null
          estado: string | null
          id_producto: number | null
          marca: string | null
          nombre: string | null
          precio_oferta: number | null
          precio_publico: number | null
          precio_reventa: number | null
          stock_actual: number | null
          stock_minimo: number | null
          tipo_fraccion: string | null
          visible_web: boolean | null
        }
        Relationships: []
      }
      pedido_items: {
        Row: {
          cantidad: number | null
          es_fraccion: boolean | null
          id_venta: number | null
          importe_total: number | null
          nombre: string | null
          precio_unitario: number | null
          tipo_fraccion: string | null
        }
        Relationships: [
          {
            foreignKeyName: "items_venta_id_venta_fkey"
            columns: ["id_venta"]
            isOneToOne: false
            referencedRelation: "ventas"
            referencedColumns: ["id_venta"]
          },
        ]
      }
      precios_venta: {
        Row: {
          fecha_actualizacion: string | null
          id_precio: number | null
          id_producto: number | null
          precio_publico: number | null
          precio_reventa: number | null
        }
        Insert: {
          fecha_actualizacion?: string | null
          id_precio?: number | null
          id_producto?: number | null
          precio_publico?: number | null
          precio_reventa?: number | null
        }
        Update: {
          fecha_actualizacion?: string | null
          id_precio?: number | null
          id_producto?: number | null
          precio_publico?: number | null
          precio_reventa?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "precios_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: true
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      v_compra_sugerida: {
        Row: {
          es_insumo: boolean | null
          id_producto: number | null
          promedio_diario: number | null
          stock_actual: number | null
          stock_minimo: number | null
          sugerido: number | null
          total: number | null
        }
        Relationships: []
      }
      v_comprobantes_lista: {
        Row: {
          cuenta_aplicada: boolean | null
          descuento: number | null
          estado: string | null
          fecha_carga: string | null
          fecha_comprobante: string | null
          id_archivo_drive: string | null
          id_comprobante: number | null
          imagen_path: string | null
          imputa_stock: boolean | null
          items: number | null
          items_ingresados: number | null
          nota_revision: string | null
          numero_comprobante: string | null
          perc_iibb: number | null
          perc_iva: number | null
          proveedor: string | null
          subtotal: number | null
          tipo_comprobante: string | null
          total_comprobante: number | null
          total_iva: number | null
          total_percepciones: number | null
          ultima_modificacion: string | null
        }
        Relationships: []
      }
      v_costos_bajaron: {
        Row: {
          costo: number | null
          costo_actual: number | null
          descuento_pct: number | null
          documento: string | null
          fecha: string | null
          fuente: string | null
          id_producto: number | null
          proveedor: string | null
          variacion_pct: number | null
        }
        Relationships: []
      }
      v_costos_comprobante: {
        Row: {
          costo_actual: number | null
          costo_actual_efectivo: number | null
          costo_base: number | null
          costo_comprobante: number | null
          costo_comprobante_bruto: number | null
          descuento_pct: number | null
          fecha_comprobante: string | null
          id_comprobante: number | null
          id_item: number | null
          id_producto: number | null
          nombre: string | null
          numero_comprobante: string | null
          proveedor: string | null
        }
        Relationships: [
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "catalogo_web"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "panel_productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_compra_sugerida"
            referencedColumns: ["id_producto"]
          },
          {
            foreignKeyName: "items_compra_id_producto_fkey"
            columns: ["id_producto"]
            isOneToOne: false
            referencedRelation: "v_stock_bajo"
            referencedColumns: ["id_producto"]
          },
        ]
      }
      v_costos_subieron: {
        Row: {
          costo: number | null
          costo_actual: number | null
          descuento_pct: number | null
          documento: string | null
          fecha: string | null
          fuente: string | null
          id_producto: number | null
          proveedor: string | null
          variacion_pct: number | null
        }
        Relationships: []
      }
      v_cuadre_cta_cte: {
        Row: {
          diferencia: number | null
          fecha_corte: string | null
          id_proveedor: number | null
          razon_social: string | null
          saldo_calculado: number | null
          saldo_guardado: number | null
          saldo_inicial: number | null
        }
        Relationships: []
      }
      v_stock_bajo: {
        Row: {
          codigo_ean: string | null
          codigo_interno: string | null
          id_producto: number | null
          imagen_url: string | null
          nombre: string | null
          stock_actual: number | null
          stock_minimo: number | null
        }
        Insert: {
          codigo_ean?: string | null
          codigo_interno?: string | null
          id_producto?: number | null
          imagen_url?: string | null
          nombre?: string | null
          stock_actual?: number | null
          stock_minimo?: number | null
        }
        Update: {
          codigo_ean?: string | null
          codigo_interno?: string | null
          id_producto?: number | null
          imagen_url?: string | null
          nombre?: string | null
          stock_actual?: number | null
          stock_minimo?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      _referido_pct: { Args: never; Returns: number }
      _reposiciones_base: {
        Args: never
        Returns: {
          cliente: string
          dias_restantes: number
          especie: string
          fecha_estimada: string
          id_mascota: number
          id_producto: number
          mascota: string
          producto: string
          telefono: string
          ultima_compra: string
          ultimo_aviso: string
          user_id: string
        }[]
      }
      actualizar_comprobante: {
        Args: {
          p_corrige: boolean
          p_cta: boolean
          p_id: number
          p_motivo?: string
          p_stock: boolean
          p_upd: Json
          p_usuario: string
        }
        Returns: Json
      }
      aplicar_costos_comprobantes: {
        Args: { p_productos: number[] }
        Returns: number
      }
      aplicar_cta_cte: {
        Args: { p_id_comprobante?: number; p_simular?: boolean }
        Returns: Json
      }
      aplicar_ingresos_pendientes: { Args: never; Returns: number }
      aprobar_comprobante: {
        Args: {
          p_aprobar: boolean
          p_id: number
          p_nota?: string
          p_sin_costo?: number[]
        }
        Returns: Json
      }
      archivar_pedido: {
        Args: { p_en_registro: boolean; p_id_venta: number }
        Returns: undefined
      }
      borrar_comprobante: {
        Args: { p_id: number; p_usuario: string }
        Returns: string
      }
      borrar_comprobante_previa: { Args: { p_id: number }; Returns: Json }
      borrar_pedido: { Args: { p_id_venta: number }; Returns: undefined }
      cambiar_estado_pedido: {
        Args: { p_estado: string; p_id_venta: number; p_motivo?: string }
        Returns: undefined
      }
      cargar_comprobante_compra: { Args: { p: Json }; Returns: number }
      cargar_comprobante_json: {
        Args: { p_file: string; p_nombre: string; p_usuario?: string; x: Json }
        Returns: Json
      }
      cargar_comprobante_json_nuevo: {
        Args: { p_file: string; p_nombre: string; p_usuario?: string; x: Json }
        Returns: Json
      }
      cargar_envio: {
        Args: { p_costo: number; p_id_venta: number }
        Returns: undefined
      }
      cargar_lote_comprobantes: { Args: { p: Json }; Returns: Json }
      clasificar_documento: {
        Args: {
          p_es_lista?: boolean
          p_fecha: string
          p_numero: string
          p_proveedor: number
          p_tipo: string
          p_total: number
          p_ultima_lista?: string
        }
        Returns: {
          afecta_cta_cte: boolean
          afecta_stock: boolean
          destino: string
          motivo: string
        }[]
      }
      comprobante_movimientos_cc: {
        Args: { p_id_proveedor: number; p_numero: string }
        Returns: {
          clase: string
          efecto: number
          id_movimiento_cc: number
        }[]
      }
      comprobante_stock: {
        Args: { p_id: number }
        Returns: {
          contado_despues: boolean
          filas_pendientes: number
          id_producto: number
          neto: number
          pendiente: number
          viejo: boolean
        }[]
      }
      confirmar_pago_envio: {
        Args: { p_id_venta: number; p_mp_payment_id: string }
        Returns: undefined
      }
      confirmar_pago_web: {
        Args: { p_id_venta: number; p_monto: number; p_mp_payment_id: string }
        Returns: string
      }
      confirmar_stock_masivo: { Args: { p_nota?: string }; Returns: number }
      confirmar_stock_real: {
        Args: { p_cantidad: number; p_id_producto: number; p_nota?: string }
        Returns: number
      }
      corregir_impacto_comprobante: {
        Args: {
          p_costo?: boolean
          p_cta: boolean
          p_id: number
          p_motivo?: string
          p_stock: boolean
          p_usuario: string
        }
        Returns: Json
      }
      costo_con_impuestos: {
        Args: {
          p_costo_neto: number
          p_percepcion_pct?: number
          p_retencion_pct?: number
          p_tiene_iva: boolean
        }
        Returns: number
      }
      crear_pedido: {
        Args: {
          p_codigo_ref?: string
          p_email?: string
          p_id_medio: number
          p_items: Json
          p_nombre?: string
          p_nota?: string
          p_telefono?: string
        }
        Returns: number
      }
      crear_pedido_catalogo: {
        Args: {
          p_device: string
          p_id_medio: number
          p_items: Json
          p_nombre: string
          p_nota?: string
          p_telefono: string
          p_token: string
        }
        Returns: number
      }
      crear_venta: {
        Args: { p_id_cliente: number; p_items: Json; p_pagos?: Json }
        Returns: number
      }
      cuidados_para_avisar: {
        Args: { p_dias: number }
        Returns: {
          dias_restantes: number
          id_cuidado: number
          id_producto: number
          mascota: string
          titulo: string
          user_id: string
        }[]
      }
      descuento_pedido: {
        Args: { p_codigo?: string }
        Returns: {
          motivo: string
          pct: number
        }[]
      }
      editar_comprobante_aprobado: {
        Args: { p_cab: Json; p_id: number; p_items?: Json }
        Returns: Json
      }
      es_admin: { Args: never; Returns: boolean }
      es_staff: { Args: never; Returns: boolean }
      expirar_pedidos_pendientes: {
        Args: { p_horas?: number }
        Returns: number
      }
      fijar_accion_proveedor_tipo: {
        Args: {
          p_accion_costo?: string
          p_accion_cta: string
          p_accion_stock: string
          p_id_proveedor: number
          p_motivo?: string
          p_tipo: string
          p_usuario: string
        }
        Returns: Json
      }
      fijar_costo_envio: {
        Args: { p_id_venta: number; p_monto: number }
        Returns: undefined
      }
      fijar_precios: {
        Args: { p_id_producto: number; p_publico: number; p_reventa: number }
        Returns: undefined
      }
      get_low_stock_products: {
        Args: never
        Returns: {
          id_producto: number
          nombre: string
          stock_actual: number
          stock_minimo: number
        }[]
      }
      guardar_precio_venta: {
        Args: {
          p_id_producto: number
          p_precio_publico: number
          p_precio_reventa: number
        }
        Returns: undefined
      }
      ingresar_mercaderia: {
        Args: { p_cantidad: number; p_id_producto: number; p_nota?: string }
        Returns: number
      }
      ingresos_pendientes_resumen: { Args: never; Returns: Json }
      lista_referidos: {
        Args: never
        Returns: {
          codigo: string
          creado_en: string
          descuento_premio: number
          descuento_referido: number
          estado_venta: string
          id_referido: number
          id_venta_premio: number
          id_venta_referido: number
          premio_estado: string
          referido: string
          referidor: string
        }[]
      }
      marcar_archivo_impactado: {
        Args: { p_id_comprobante: number; p_id_movimiento_cc: number }
        Returns: undefined
      }
      marcar_envio_cobrado: {
        Args: { p_id_venta: number; p_medio: string }
        Returns: undefined
      }
      margen_sugerido: {
        Args: {
          p_cantidad_fraccion: number
          p_categoria: string
          p_es_fraccion: boolean
          p_tipo_fraccion: string
        }
        Returns: number
      }
      metricas_crecimiento: { Args: { p_dias?: number }; Returns: Json }
      mi_codigo_referido: { Args: never; Returns: string }
      norm_cat: { Args: { t: string }; Returns: string }
      norm_categoria: { Args: { c: string }; Returns: string }
      norm_text: { Args: { t: string }; Returns: string }
      numero_comprobante_clave: { Args: { p_numero: string }; Returns: string }
      obtener_cambios_recientes_costos: {
        Args: { dias_atras?: number }
        Returns: {
          diferencia: number
          fecha_actual: string
          fecha_anterior: string
          id_producto: number
          id_proveedor: number
          nombre_producto: string
          pct_cambio: number
          precio_actual: number
          precio_anterior: number
          razon_social: string
        }[]
      }
      obtener_historial_precios_producto: {
        Args: { p_id_producto: number; p_limit?: number }
        Returns: {
          documento_ref: string
          fecha_cambio: string
          id_historial: number
          id_producto: number
          margen_anterior: number
          margen_nuevo: number
          motivo: string
          porcentaje_cambio: number
          precio_anterior: number
          precio_nuevo: number
          tipo_cambio: string
          usuario_responsable: string
        }[]
      }
      obtener_movimientos_proveedor: {
        Args: { p_id_proveedor: number; p_limit?: number; p_offset?: number }
        Returns: {
          concepto: string
          fecha_operacion: string
          fecha_registro: string
          id_movimiento_cc: number
          importe: number
          referencia_id: string
          saldo_resultante: number
          tipo: string
          usuario_responsable: string
        }[]
      }
      obtener_saldo_proveedor: {
        Args: { p_id_proveedor: number }
        Returns: {
          id_proveedor: number
          limite_credito: number
          razon_social: string
          saldo_deuda: number
        }[]
      }
      pct_reventa: { Args: { p_categoria: string }; Returns: number }
      precio_publico: {
        Args: { p_costo_base: number; p_margen: number }
        Returns: number
      }
      recalcular_producto: { Args: { p_id: number }; Returns: number }
      registrar_compra: {
        Args: {
          p_fecha: string
          p_id_proveedor: number
          p_items: Json
          p_numero: string
          p_percepciones?: number
          p_tipo: string
          p_total_iva?: number
        }
        Returns: number
      }
      registrar_evento: {
        Args: { p_codigo?: string; p_id_producto?: number; p_tipo: string }
        Returns: undefined
      }
      registrar_movimiento_proveedor: {
        Args: {
          p_fecha?: string
          p_id_proveedor: number
          p_importe: number
          p_medio?: string
          p_obs?: string
          p_referencia?: string
          p_tipo: string
        }
        Returns: number
      }
      reposiciones: {
        Args: { p_todas?: boolean }
        Returns: {
          cliente: string
          dias_restantes: number
          especie: string
          fecha_estimada: string
          id_mascota: number
          id_producto: number
          mascota: string
          producto: string
          telefono: string
          ultima_compra: string
        }[]
      }
      reposiciones_para_avisar: {
        Args: { p_dias: number }
        Returns: {
          dias_restantes: number
          id_mascota: number
          id_producto: number
          mascota: string
          producto: string
          user_id: string
        }[]
      }
      resolver_comprobante: {
        Args: {
          p_accion: string
          p_costo?: boolean
          p_cta_cte?: boolean
          p_id: number
          p_nota?: string
          p_stock?: boolean
        }
        Returns: string
      }
      revision_comprobantes: { Args: { p_estados?: string[] }; Returns: Json }
      rol_actual: { Args: never; Returns: string }
      saldo_cta_cte_calculado: { Args: { p_id: number }; Returns: number }
      signo_cta_cte_comprobante: {
        Args: { p_id_proveedor: number; p_tipo: string }
        Returns: number
      }
      tiene_permiso: { Args: { p: string }; Returns: boolean }
      validar_costos_producto: {
        Args: { p_id_producto: number }
        Returns: {
          codigo_interno: string
          costo_bd: number
          costo_comprobante: number
          diferencia_pct: number
          id_producto: number
          nombre: string
          tiene_descrepancia: boolean
          ultimo_comprobante_fecha: string
        }[]
      }
      validar_todos_costos: {
        Args: never
        Returns: {
          codigo_interno: string
          costo_bd: number
          costo_comprobante: number
          diferencia_pct: number
          id_producto: number
          nombre: string
          tiene_descrepancia: boolean
          ultimo_comprobante_fecha: string
        }[]
      }
      vincular_duplicados: {
        Args: {
          p_descripcion: string
          p_excluir_item: number
          p_id_producto: number
          p_id_proveedor: number
        }
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
