"""Règles d'intégrité métier garanties par PostgreSQL (triggers).

Ces règles sont aussi vérifiées par l'API, mais les inscrire dans la base garantit
qu'AUCUN chemin (bug, script, accès concurrent) ne peut les contourner :

1. invitation_events.seats_allowed  ≤ invitations.max_seats
2. nombre d'accompagnateurs         ≤ invitations.max_seats - 1
3. rsvp.attendees_count             ≤ invitation_events.seats_allowed
4. check_ins.persons_count          ≤ invitation_events.seats_allowed
5. Σ drink_selections.quantity      ≤ invitation_events.seats_allowed
6. places occupées d'une table      ≤ tables.capacity
7. personnes placées (par cérémonie) ≤ invitation_events.seats_allowed

Les vérifications concurrentes sont sérialisées par SELECT … FOR UPDATE sur la ligne « parente ».

Revision ID: 0002
Revises: 0001
"""
from collections.abc import Sequence

from alembic import op

revision: str = "0002"
down_revision: str | None = "0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

# (nom, table, événements, corps de la fonction)
TRIGGERS: list[tuple[str, str, str, str]] = [
    (
        "invitation_event_seats", "invitation_events", "INSERT OR UPDATE OF seats_allowed, invitation_id",
        """
        DECLARE v_max integer;
        BEGIN
          SELECT max_seats INTO v_max FROM invitations WHERE id = NEW.invitation_id FOR UPDATE;
          IF NEW.seats_allowed > v_max THEN
            RAISE EXCEPTION 'Places autorisées (%) supérieures au maximum de l''invitation (%)', NEW.seats_allowed, v_max
              USING ERRCODE = 'check_violation', CONSTRAINT = 'seats_allowed_within_invitation';
          END IF;
          RETURN NEW;
        END;
        """,
    ),
    (
        "invitation_max_seats_shrink", "invitations", "UPDATE OF max_seats",
        """
        DECLARE v_needed integer;
        BEGIN
          SELECT GREATEST(
                   COALESCE((SELECT max(seats_allowed) FROM invitation_events WHERE invitation_id = NEW.id), 0),
                   (SELECT count(*) + 1 FROM companions WHERE invitation_id = NEW.id)
                 ) INTO v_needed;
          IF NEW.max_seats < v_needed THEN
            RAISE EXCEPTION 'Impossible de réduire à % places : % déjà attribuées', NEW.max_seats, v_needed
              USING ERRCODE = 'check_violation', CONSTRAINT = 'max_seats_not_below_usage';
          END IF;
          RETURN NEW;
        END;
        """,
    ),
    (
        "companions_limit", "companions", "INSERT OR UPDATE OF invitation_id",
        """
        DECLARE v_max integer; v_count integer;
        BEGIN
          SELECT max_seats INTO v_max FROM invitations WHERE id = NEW.invitation_id FOR UPDATE;
          SELECT count(*) INTO v_count FROM companions WHERE invitation_id = NEW.invitation_id AND id <> NEW.id;
          IF v_count + 1 > v_max - 1 THEN
            RAISE EXCEPTION 'Nombre maximum d''accompagnateurs atteint (%)', v_max - 1
              USING ERRCODE = 'check_violation', CONSTRAINT = 'companions_within_invitation';
          END IF;
          RETURN NEW;
        END;
        """,
    ),
    (
        "rsvp_attendees", "rsvp", "INSERT OR UPDATE OF attendees_count, invitation_event_id",
        """
        DECLARE v_allowed integer;
        BEGIN
          SELECT seats_allowed INTO v_allowed FROM invitation_events WHERE id = NEW.invitation_event_id FOR UPDATE;
          IF NEW.attendees_count > v_allowed THEN
            RAISE EXCEPTION 'Nombre de participants (%) supérieur aux places autorisées (%)', NEW.attendees_count, v_allowed
              USING ERRCODE = 'check_violation', CONSTRAINT = 'attendees_within_seats';
          END IF;
          RETURN NEW;
        END;
        """,
    ),
    (
        "check_in_persons", "check_ins", "INSERT OR UPDATE OF persons_count",
        """
        DECLARE v_allowed integer;
        BEGIN
          SELECT seats_allowed INTO v_allowed FROM invitation_events
           WHERE invitation_id = NEW.invitation_id AND event_id = NEW.event_id;
          IF NEW.persons_count > v_allowed THEN
            RAISE EXCEPTION 'Arrivées (%) supérieures aux places autorisées (%)', NEW.persons_count, v_allowed
              USING ERRCODE = 'check_violation', CONSTRAINT = 'check_in_within_seats';
          END IF;
          RETURN NEW;
        END;
        """,
    ),
    (
        "drink_quantity", "drink_selections", "INSERT OR UPDATE OF quantity, invitation_id, event_id",
        """
        DECLARE v_allowed integer; v_total integer;
        BEGIN
          SELECT seats_allowed INTO v_allowed FROM invitation_events
           WHERE invitation_id = NEW.invitation_id AND event_id = NEW.event_id FOR UPDATE;
          SELECT COALESCE(sum(quantity), 0) + NEW.quantity INTO v_total FROM drink_selections
           WHERE invitation_id = NEW.invitation_id AND event_id = NEW.event_id AND id <> NEW.id;
          IF v_total > v_allowed THEN
            RAISE EXCEPTION 'Boissons choisies (%) supérieures aux places autorisées (%)', v_total, v_allowed
              USING ERRCODE = 'check_violation', CONSTRAINT = 'drinks_within_seats';
          END IF;
          RETURN NEW;
        END;
        """,
    ),
    (
        "table_capacity", "table_assignments", "INSERT OR UPDATE OF table_id",
        """
        DECLARE v_capacity integer; v_used integer;
        BEGIN
          SELECT capacity INTO v_capacity FROM tables WHERE id = NEW.table_id FOR UPDATE;
          SELECT count(*) INTO v_used FROM table_assignments WHERE table_id = NEW.table_id AND id <> NEW.id;
          IF v_used + 1 > v_capacity THEN
            RAISE EXCEPTION 'La table est complète (% places)', v_capacity
              USING ERRCODE = 'check_violation', CONSTRAINT = 'table_capacity';
          END IF;
          IF NEW.seat_number IS NOT NULL AND (NEW.seat_number < 1 OR NEW.seat_number > v_capacity) THEN
            RAISE EXCEPTION 'Numéro de place invalide (%)', NEW.seat_number
              USING ERRCODE = 'check_violation', CONSTRAINT = 'seat_number_range';
          END IF;
          RETURN NEW;
        END;
        """,
    ),
    (
        "assignment_seats", "table_assignments", "INSERT OR UPDATE OF invitation_id, event_id",
        """
        DECLARE v_allowed integer; v_used integer;
        BEGIN
          SELECT seats_allowed INTO v_allowed FROM invitation_events
           WHERE invitation_id = NEW.invitation_id AND event_id = NEW.event_id FOR UPDATE;
          SELECT count(*) INTO v_used FROM table_assignments
           WHERE invitation_id = NEW.invitation_id AND event_id = NEW.event_id AND id <> NEW.id;
          IF v_used + 1 > v_allowed THEN
            RAISE EXCEPTION 'Toutes les places de cette invitation sont déjà placées (%)', v_allowed
              USING ERRCODE = 'check_violation', CONSTRAINT = 'assignments_within_seats';
          END IF;
          RETURN NEW;
        END;
        """,
    ),
    (
        "table_capacity_shrink", "tables", "UPDATE OF capacity",
        """
        DECLARE v_used integer;
        BEGIN
          SELECT count(*) INTO v_used FROM table_assignments WHERE table_id = NEW.id;
          IF NEW.capacity < v_used THEN
            RAISE EXCEPTION 'Capacité (%) inférieure aux places déjà occupées (%)', NEW.capacity, v_used
              USING ERRCODE = 'check_violation', CONSTRAINT = 'table_capacity';
          END IF;
          RETURN NEW;
        END;
        """,
    ),
]


def upgrade() -> None:
    for name, table, events, body in TRIGGERS:
        op.execute(f"CREATE FUNCTION trg_{name}() RETURNS trigger LANGUAGE plpgsql AS $${body}$$;")
        op.execute(
            f"CREATE TRIGGER {name} BEFORE {events} ON {table} "
            f"FOR EACH ROW EXECUTE FUNCTION trg_{name}();"
        )


def downgrade() -> None:
    for name, table, _events, _body in reversed(TRIGGERS):
        op.execute(f"DROP TRIGGER IF EXISTS {name} ON {table};")
        op.execute(f"DROP FUNCTION IF EXISTS trg_{name}();")
