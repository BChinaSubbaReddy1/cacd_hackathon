# routes/inventory_routes.py
from flask import Blueprint, jsonify
from services.inventory_service import get_system_inventory

inventory_bp = Blueprint("inventory", __name__, url_prefix="/api/inventory")

# allow both /api/inventory and /api/inventory/ without redirecting
@inventory_bp.route("", methods=["GET"])
@inventory_bp.route("/", methods=["GET"], strict_slashes=False)
def inventory():
    try:
        assets = get_system_inventory()
        return jsonify(assets)
    except Exception as e:
        return jsonify({"error": str(e)}), 500