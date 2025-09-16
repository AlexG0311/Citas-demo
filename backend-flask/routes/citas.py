from flask import Blueprint, request, jsonify
from models import Cita, Cliente, Horario
from db import db
from datetime import datetime

citas_bp = Blueprint("citas", __name__)


@citas_bp.route("/citas", methods=["POST"])
def create_cita():
    data = request.json 

    cita = Cita(
        fecha=datetime.strptime(data["fecha"], "%Y-%m-%d").date(),
        estado=data.get("estado", 1),
        hora_inicio=datetime.strptime(data["hora_inicio"], "%H:%M:%S").time(),
        hora_fin=datetime.strptime(data["hora_fin"], "%H:%M:%S").time(),
        clientes_id=data["Clientes_id"],
        profesionales_id=data["Profesionales_id"],
        servicios_id=data["Servicios_id"],
        sede_id=data["sede_id"]
    )

    db.session.add(cita)

    # ✅ Buscar el horario y actualizar su estado a 'ocupado'
    horario = Horario.query.filter_by(
        fecha=data["fecha"],
        hora_inicio=datetime.strptime(data["hora_inicio"], "%H:%M:%S").time(),
        hora_fin=datetime.strptime(data["hora_fin"], "%H:%M:%S").time(),
        profesionales_id=data["Profesionales_id"]
    ).first()

    if horario:
        horario.estado = "ocupado"

    db.session.commit()
    return jsonify(cita.to_dict()), 201



# Obtener todos los horarios
@citas_bp.route('/citas', methods=['GET'])
def citas_listar():
    return jsonify([s.to_dict() for s in Cita.query.all()])



@citas_bp.route('/citas/buscar', methods=['GET'])
def buscar_citas_por_cedula():
    cedula = request.args.get('cedula')

    if not cedula:
        return jsonify({"error": "Cédula no proporcionada"}), 400

    cliente = Cliente.query.filter_by(cedula=cedula).first()

    if not cliente:
        return jsonify({"error": "Cliente no encontrado"}), 404

    citas = Cita.query.filter_by(clientes_id=cliente.id).all()

    return jsonify([cita.to_dict() for cita in citas]), 200

@citas_bp.route('/citas/<int:id>', methods=['DELETE'])
def cancelar_cita(id):
    cita = Cita.query.get(id)
    if not cita:
        return jsonify({"error": "Cita no encontrada"}), 404

    try:
        # Aquí puedes eliminar la cita o cambiar su estado a cancelada
        cita.estado = "cancelada"
        
        # Si quieres liberar el horario asociado, búscalo y cambia estado
        horario = Horario.query.filter_by(
            fecha=cita.fecha.isoformat(),
            hora_inicio=cita.hora_inicio,
            hora_fin=cita.hora_fin,
            profesionales_id=cita.profesionales_id
        ).first()
        if horario:
            horario.estado = "libre"

        db.session.commit()
        return jsonify({"mensaje": "Cita cancelada correctamente"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
    

@citas_bp.route('/citas/profesional', methods=['GET'])
def buscar_citas_por_profesional():
    cedula = request.args.get('cedula')

    if not cedula:
        return jsonify({"error": "Cédula no proporcionada"}), 400

    # Buscar el profesional por cédula
    from models import Profesional  # Import aquí para evitar dependencia circular
    profesional = Profesional.query.filter_by(cedula=cedula).first()

    if not profesional:
        return jsonify({"error": "Profesional no encontrado"}), 404

    # Buscar citas asociadas
    citas = Cita.query.filter_by(profesionales_id=profesional.id).all()

    return jsonify([cita.to_dict() for cita in citas]), 200



@citas_bp.route('/citas/<int:id>/estado', methods=['PATCH'])
def actualizar_estado_cita(id):
    cita = Cita.query.get(id)
    if not cita:
        return jsonify({"error": "Cita no encontrada"}), 404

    data = request.json
    nuevo_estado = data.get("estado")

    # Validar que se envió un estado
    if not nuevo_estado:
        return jsonify({"error": "Debe proporcionar un estado"}), 400

    # Validar que el estado sea uno válido
    estados_validos = ["pendiente", "confirmada", "cancelada", "reprogramada", "finalizada", "no_asistió", "en_proceso"]
    if nuevo_estado not in estados_validos:
        return jsonify({"error": "Estado inválido"}), 400

    try:
        cita.estado = nuevo_estado
        db.session.commit()
        return jsonify({"mensaje": "Estado actualizado correctamente", "cita": cita.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@citas_bp.route('/citas/<int:id>', methods=['PUT'])
def actualizar_cita(id):
    cita = Cita.query.get(id)
    if not cita:
        return jsonify({"error": "Cita no encontrada"}), 404

    data = request.json
    
    try:
        # Guardar los datos originales de la cita para liberar el horario anterior
        fecha_anterior = cita.fecha
        hora_inicio_anterior = cita.hora_inicio
        hora_fin_anterior = cita.hora_fin
        profesional_anterior = cita.profesionales_id
        
        # Liberar el horario anterior (cambiar estado a "libre")
        horario_anterior = Horario.query.filter_by(
            fecha=fecha_anterior.isoformat(),
            hora_inicio=hora_inicio_anterior,
            hora_fin=hora_fin_anterior,
            profesionales_id=profesional_anterior
        ).first()
        
        if horario_anterior:
            horario_anterior.estado = "libre"
        
        # Actualizar la cita con los nuevos datos
        if 'fecha' in data:
            cita.fecha = datetime.strptime(data["fecha"], "%Y-%m-%d").date()
        if 'estado' in data:
            cita.estado = data["estado"]
        if 'hora_inicio' in data:
            cita.hora_inicio = datetime.strptime(data["hora_inicio"], "%H:%M:%S").time()
        if 'hora_fin' in data:
            cita.hora_fin = datetime.strptime(data["hora_fin"], "%H:%M:%S").time()
        if 'profesionales_id' in data:
            cita.profesionales_id = data["profesionales_id"]
        if 'servicios_id' in data:
            cita.servicios_id = data["servicios_id"]
        if 'sede_id' in data:
            cita.sede_id = data["sede_id"]
        
        # Marcar el nuevo horario como "ocupado"
        if 'fecha' in data or 'hora_inicio' in data or 'hora_fin' in data or 'profesionales_id' in data:
            nuevo_horario = Horario.query.filter_by(
                fecha=cita.fecha.isoformat(),
                hora_inicio=cita.hora_inicio,
                hora_fin=cita.hora_fin,
                profesionales_id=cita.profesionales_id
            ).first()
            
            if nuevo_horario:
                nuevo_horario.estado = "ocupado"
        
        db.session.commit()
        return jsonify({"mensaje": "Cita actualizada correctamente", "cita": cita.to_dict()}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@citas_bp.route('/liberar-horario', methods=['POST'])
def liberar_horario():
    data = request.json
    
    try:
        # Buscar el horario y cambiar su estado a "libre"
        horario = Horario.query.filter_by(
            fecha=data["fecha"],
            hora_inicio=datetime.strptime(data["hora_inicio"], "%H:%M:%S").time(),
            hora_fin=datetime.strptime(data["hora_fin"], "%H:%M:%S").time(),
            profesionales_id=data["profesional_id"]
        ).first()
        
        if horario:
            horario.estado = "libre"
            db.session.commit()
            return jsonify({"mensaje": "Horario liberado correctamente"}), 200
        else:
            return jsonify({"error": "Horario no encontrado"}), 404
            
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@citas_bp.route('/citas/<int:id>', methods=['GET'])
def obtener_cita(id):
    cita = Cita.query.get(id)
    if not cita:
        return jsonify({"error": "Cita no encontrada"}), 404
    return jsonify(cita.to_dict()), 200

    